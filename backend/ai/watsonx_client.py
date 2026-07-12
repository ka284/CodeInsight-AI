"""
AI client for CodeInsight AI.
Uses Groq (free, fast) with Llama3 as the AI backend.
"""
from django.conf import settings
import json
import logging

logger = logging.getLogger(__name__)


def _get_client():
    from groq import Groq
    return Groq(api_key=settings.GROQ_API_KEY)


def _chat(system: str, user: str, max_tokens: int = 1024, temperature: float = 0.7) -> str:
    """Send a chat request to Groq and return the response text."""
    client = _get_client()
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        max_tokens=max_tokens,
        temperature=temperature,
    )
    return response.choices[0].message.content.strip()


def _chat_json(system: str, user: str, max_tokens: int = 1024, fallback: dict = None) -> dict:
    """Send a chat request and parse the response as JSON. Falls back to fallback dict on error."""
    try:
        raw = _chat(system, user, max_tokens=max_tokens, temperature=0.1)
        # Extract JSON from response (handle markdown code blocks)
        if "```json" in raw:
            raw = raw.split("```json")[1].split("```")[0].strip()
        elif "```" in raw:
            raw = raw.split("```")[1].split("```")[0].strip()
        return json.loads(raw)
    except Exception as e:
        logger.error(f"JSON parse error: {e}")
        return fallback or {}


# ──────────────────────────────────────────────
# Code Analysis
# ──────────────────────────────────────────────

def run_code_analysis(project_name: str, file_tree: str, file_samples: str) -> dict:
    """Run AI-powered code analysis on a project."""
    system = "You are an expert software engineer. Always respond with valid JSON only, no explanation."
    user = f"""Analyze this project and return a JSON object with these exact fields:
- language: primary programming language (string)
- framework: main framework detected, or "None" (string)
- summary: 3-5 sentence project description (string)
- key_components: list of main modules/components (array of strings)
- tech_stack: list of technologies used (array of strings)
- architecture_pattern: detected pattern like MVC, microservices, etc. (string)

Project: {project_name}
File Tree:
{file_tree}

Sample Files:
{file_samples}

Respond ONLY with valid JSON."""

    return _chat_json(system, user, max_tokens=800, fallback={
        "language": "Unknown", "framework": "None",
        "summary": "AI analysis unavailable.", "key_components": [],
        "tech_stack": [], "architecture_pattern": "Unknown",
    })


# ──────────────────────────────────────────────
# Documentation Generation
# ──────────────────────────────────────────────

def generate_readme(project_data: dict) -> str:
    """Generate a README.md for the project."""
    try:
        system = "You are a technical writer. Generate clean, professional Markdown documentation."
        user = f"""Generate a comprehensive README.md for this project:

Project: {project_data['name']}
Language: {project_data.get('language', '')}
Framework: {project_data.get('framework', '')}
Summary: {project_data.get('summary', '')}
Dependencies: {', '.join(project_data.get('dependencies', []))}
File Structure:
{project_data.get('file_tree', '')}

Include: title, description, features, tech stack table, installation, usage, API docs if applicable, license.
Use proper Markdown formatting."""
        return _chat(system, user, max_tokens=2000, temperature=0.4)
    except Exception as e:
        logger.error(f"README generation failed: {e}")
        return f"# {project_data['name']}\n\nAI documentation generation unavailable."


def generate_api_docs(project_name: str, api_files: str, language: str) -> str:
    """Generate API documentation."""
    try:
        system = "You are an API documentation expert. Generate clear Markdown API docs."
        user = f"""Generate API documentation for:

Project: {project_name}
Language: {language}
Code:
{api_files}

Include: endpoints, request/response formats, authentication, examples, error codes."""
        return _chat(system, user, max_tokens=2000, temperature=0.3)
    except Exception as e:
        logger.error(f"API docs generation failed: {e}")
        return "API documentation generation unavailable."


def generate_function_docs(file_content: str, language: str) -> str:
    """Add documentation to functions in code."""
    try:
        system = "You are a code documentation expert."
        user = f"""Add docstrings/JSDoc comments to all functions in this {language} code.
Include: parameters, return types, exceptions, usage examples.

{file_content}"""
        return _chat(system, user, max_tokens=3000, temperature=0.2)
    except Exception as e:
        logger.error(f"Function docs generation failed: {e}")
        return file_content


# ──────────────────────────────────────────────
# Security Analysis
# ──────────────────────────────────────────────

def run_security_scan(project_name: str, file_samples: str, language: str) -> dict:
    """Run AI-powered security analysis."""
    system = "You are a security expert. Always respond with valid JSON only."
    user = f"""Perform a security audit and return JSON with these exact fields:
- vulnerabilities: array of objects with: type, severity (critical/high/medium/low), file, line, description, recommendation
- overall_score: security score 0-100 (100 = most secure) (number)
- critical_count: number (integer)
- high_count: number (integer)
- medium_count: number (integer)
- low_count: number (integer)
- summary: brief security assessment (string)

Check for: SQL injection, XSS, hardcoded credentials, weak auth, insecure APIs, missing validation, exposed secrets.

Project: {project_name}
Language: {language}
Code:
{file_samples}

Respond ONLY with valid JSON."""

    return _chat_json(system, user, max_tokens=2000, fallback={
        "vulnerabilities": [], "overall_score": 50,
        "critical_count": 0, "high_count": 0, "medium_count": 0, "low_count": 0,
        "summary": "Security scan unavailable.",
    })


# ──────────────────────────────────────────────
# Code Review
# ──────────────────────────────────────────────

def run_code_review(project_name: str, file_samples: str, language: str) -> dict:
    """Run AI-powered code review."""
    system = "You are a senior software engineer. Always respond with valid JSON only."
    user = f"""Perform a code review and return JSON with these exact fields:
- issues: array of objects with: type, severity (critical/high/medium/low), file, line, description, suggestion
  (types: duplicate_code, long_method, poor_naming, high_complexity, dead_code, code_smell)
- maintainability_score: 0-100 (number)
- complexity_score: 0-100 (number)
- overall_score: 0-100 (number)
- summary: brief assessment (string)
- top_improvements: array of strings (top 5 improvements)

Project: {project_name}
Language: {language}
Code:
{file_samples}

Respond ONLY with valid JSON."""

    return _chat_json(system, user, max_tokens=2000, fallback={
        "issues": [], "maintainability_score": 50,
        "complexity_score": 50, "overall_score": 50,
        "summary": "Code review unavailable.", "top_improvements": [],
    })


def run_refactoring_suggestions(file_content: str, language: str, issues: str) -> dict:
    """Generate refactoring suggestions."""
    system = "You are an expert software engineer. Always respond with valid JSON only."
    user = f"""Suggest refactoring improvements and return JSON with:
- suggestions: array of objects with: title, description, before_code, after_code, impact (high/medium/low), category
  (categories: naming, structure, performance, modularity, best_practices)
- overall_recommendation: summary string

Language: {language}
Known Issues: {issues}
Code:
{file_content[:2000]}

Respond ONLY with valid JSON."""

    return _chat_json(system, user, max_tokens=2000, fallback={
        "suggestions": [], "overall_recommendation": "Refactoring analysis unavailable."
    })


# ──────────────────────────────────────────────
# Architecture
# ──────────────────────────────────────────────

def generate_architecture(project_name: str, file_tree: str, file_samples: str, language: str) -> dict:
    """Generate architecture analysis and diagrams."""
    system = "You are a software architect. Always respond with valid JSON only."
    user = f"""Analyze this project architecture and return JSON with:
- folder_structure: annotated folder structure with descriptions (string)
- components: array of objects with: name, type, description, dependencies
- data_flow: description of how data flows (string)
- architecture_pattern: detected pattern (string)
- class_diagram_mermaid: valid Mermaid.js classDiagram code (string)
- dependency_graph_mermaid: valid Mermaid.js graph code (string)
- app_flow_mermaid: valid Mermaid.js flowchart code (string)

Project: {project_name}
Language: {language}
File Tree:
{file_tree}

Respond ONLY with valid JSON."""

    return _chat_json(system, user, max_tokens=3000, fallback={
        "folder_structure": "", "components": [],
        "data_flow": "Architecture analysis unavailable.",
        "architecture_pattern": "Unknown",
        "class_diagram_mermaid": "", "dependency_graph_mermaid": "", "app_flow_mermaid": "",
    })


# ──────────────────────────────────────────────
# AI Chat Assistant
# ──────────────────────────────────────────────

def chat_with_project(
    project_name: str,
    project_summary: str,
    file_tree: str,
    language: str,
    framework: str,
    chat_history: str,
    question: str,
) -> str:
    """Answer a developer's question about a project using AI."""
    try:
        system = f"""You are CodeInsight AI, an expert software engineering assistant.
You have deep knowledge of the following project:

Project: {project_name}
Language: {language}
Framework: {framework}
Summary: {project_summary}
File Structure:
{file_tree}

Answer questions clearly and technically. Reference specific file paths, function names, and code patterns when relevant."""

        user = f"""Previous conversation:
{chat_history}

Question: {question}"""

        return _chat(system, user, max_tokens=1024, temperature=0.7)
    except Exception as e:
        logger.error(f"Chat failed: {e}")
        return "I'm unable to process your question at this time. Please try again."
