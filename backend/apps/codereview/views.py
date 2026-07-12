"""Views for codereview app."""
from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import RetrieveAPIView
from django.http import HttpResponse
from apps.projects.models import Project
from .models import CodeReviewReport
from .serializers import CodeReviewReportSerializer
from ai.watsonx_client import run_code_review, run_refactoring_suggestions
from utils.code_extractor import CodeExtractor


class RunCodeReviewView(APIView):
    """Run AI code review for a project."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            project = Project.objects.get(id=pk, user=request.user)
        except Project.DoesNotExist:
            return Response({'error': 'Project not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not project.extracted_path:
            return Response({'error': 'Project not extracted yet.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            extractor = CodeExtractor()
            index = extractor.index_files(project.extracted_path)
            file_samples = extractor.get_file_samples(index['file_list'])

            from django.conf import settings as _s
            if getattr(_s, 'GROQ_API_KEY', '') != '':
                review_result = run_code_review(
                    project_name=project.name,
                    file_samples=file_samples,
                    language=project.language or index['primary_language'],
                )
                issues_str = str(review_result.get('issues', []))
                refactor_result = run_refactoring_suggestions(
                    file_content=file_samples,
                    language=project.language or index['primary_language'],
                    issues=issues_str[:500],
                )
            else:
                review_result = {
                    'issues': [],
                    'maintainability_score': 70,
                    'complexity_score': 60,
                    'overall_score': 65,
                    'summary': 'AI code review requires watsonx.ai credentials. Configure WATSONX_API_KEY to enable full analysis.',
                    'top_improvements': [],
                }
                refactor_result = {'suggestions': []}

            report, _ = CodeReviewReport.objects.update_or_create(
                project=project,
                defaults={
                    'issues': review_result.get('issues', []),
                    'refactoring_suggestions': refactor_result.get('suggestions', []),
                    'maintainability_score': review_result.get('maintainability_score', 50),
                    'complexity_score': review_result.get('complexity_score', 50),
                    'overall_score': review_result.get('overall_score', 50),
                    'summary': review_result.get('summary', ''),
                    'top_improvements': review_result.get('top_improvements', []),
                    'is_generated': True,
                }
            )

            # Update project scores
            project.maintainability_score = review_result.get('maintainability_score', project.maintainability_score)
            project.complexity_score = review_result.get('complexity_score', project.complexity_score)
            project.save(update_fields=['maintainability_score', 'complexity_score'])

            return Response(CodeReviewReportSerializer(report).data)

        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class CodeReviewDetailView(RetrieveAPIView):
    """Get code review report for a project."""
    serializer_class = CodeReviewReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return CodeReviewReport.objects.get(
            project__id=self.kwargs['pk'],
            project__user=self.request.user
        )


class CodeReviewPDFView(APIView):
    """Download code review report as PDF."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            report = CodeReviewReport.objects.get(
                project__id=pk, project__user=request.user
            )
        except CodeReviewReport.DoesNotExist:
            return Response({'error': 'No code review report found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            from reportlab.lib.pagesizes import letter
            from reportlab.lib import colors
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
            from reportlab.lib.units import inch
            import io

            buffer = io.BytesIO()
            doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.75*inch, bottomMargin=0.75*inch)
            styles = getSampleStyleSheet()
            story = []

            # Title
            title_style = ParagraphStyle('Title', parent=styles['Title'], fontSize=20, spaceAfter=6)
            story.append(Paragraph(f"Code Review Report: {report.project.name}", title_style))
            story.append(Paragraph("Generated by CodeInsight AI", styles['Normal']))
            story.append(Spacer(1, 0.3*inch))

            # Scores
            story.append(Paragraph("Scores", styles['Heading2']))
            score_data = [
                ['Overall Score', 'Maintainability', 'Complexity'],
                [f"{report.overall_score}/100", f"{report.maintainability_score}/100", f"{report.complexity_score}/100"],
            ]
            score_table = Table(score_data, hAlign='LEFT')
            score_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#7c3aed')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 10),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f8fafc'), colors.white]),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('PADDING', (0, 0), (-1, -1), 8),
            ]))
            story.append(score_table)
            story.append(Spacer(1, 0.2*inch))

            if report.summary:
                story.append(Paragraph("Summary", styles['Heading2']))
                story.append(Paragraph(report.summary, styles['Normal']))
                story.append(Spacer(1, 0.2*inch))

            # Issues
            story.append(Paragraph(f"Issues ({len(report.issues)})", styles['Heading2']))
            SEV_COLORS = {'critical': '#dc2626', 'high': '#ea580c', 'medium': '#ca8a04', 'low': '#16a34a'}
            for issue in report.issues:
                sev = issue.get('severity', 'low')
                sev_style = ParagraphStyle('sev', parent=styles['Normal'],
                                           textColor=colors.HexColor(SEV_COLORS.get(sev, '#6b7280')),
                                           fontName='Helvetica-Bold', fontSize=9)
                story.append(Paragraph(f"[{sev.upper()}] {issue.get('type', '')} — {issue.get('description', '')}", sev_style))
                if issue.get('suggestion'):
                    rec_style = ParagraphStyle('rec', parent=styles['Normal'], textColor=colors.HexColor('#1d4ed8'), fontSize=9)
                    story.append(Paragraph(f"Suggestion: {issue['suggestion']}", rec_style))
                if issue.get('file'):
                    story.append(Paragraph(f"File: {issue['file']}", styles['Code']))
                story.append(Spacer(1, 0.1*inch))

            # Refactoring suggestions
            if report.refactoring_suggestions:
                story.append(Spacer(1, 0.1*inch))
                story.append(Paragraph(f"Refactoring Suggestions ({len(report.refactoring_suggestions)})", styles['Heading2']))
                for s in report.refactoring_suggestions:
                    impact_style = ParagraphStyle('imp', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=10)
                    story.append(Paragraph(f"{s.get('title', '')} [{s.get('impact', '').upper()}]", impact_style))
                    story.append(Paragraph(s.get('description', ''), styles['Normal']))
                    story.append(Spacer(1, 0.1*inch))

            doc.build(story)
            buffer.seek(0)
            filename = f"code_review_{report.project.name}.pdf"
            return HttpResponse(buffer.read(), content_type='application/pdf',
                                headers={'Content-Disposition': f'attachment; filename="{filename}"'})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
