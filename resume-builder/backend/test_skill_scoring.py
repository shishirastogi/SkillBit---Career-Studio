"""Unit tests for deterministic skill extraction, matching, scoring, and advisory validation."""

import unittest

from skill_gap import AdvisoryReport, CertificationRecommendationItem, build_fallback_advisory, sanitize_url
from skill_scoring import ScoringConfig, calculate_skill_gap, extract_skills


class TestSkillScoringEngine(unittest.TestCase):
    def test_identical_inputs_produce_identical_scores(self):
        resume = "Skills: Python, FastAPI, MySQL, Git. Built REST APIs with Python."
        jd = """
        Required:
        - Python
        - FastAPI
        - PostgreSQL
        Preferred:
        - Docker
        """
        r1 = calculate_skill_gap(resume, jd)
        r2 = calculate_skill_gap(resume, jd)
        self.assertEqual(r1.score, r2.score)
        self.assertEqual(r1.to_dict(), r2.to_dict())

    def test_changing_jd_changes_score(self):
        resume = "Built APIs using Python, FastAPI, and PostgreSQL."
        jd_match = "Required: Python, FastAPI, PostgreSQL"
        jd_stretch = "Required: Python, FastAPI, Kubernetes, Terraform, AWS"
        s_match = calculate_skill_gap(resume, jd_match).score
        s_stretch = calculate_skill_gap(resume, jd_stretch).score
        self.assertEqual(s_match, 100)
        self.assertLess(s_stretch, s_match)

    def test_changing_resume_changes_score(self):
        jd = "Required: Python, FastAPI, PostgreSQL, Docker"
        weak = "Skills: Python"
        strong = "Skills: Python, FastAPI, PostgreSQL, Docker"
        self.assertLess(
            calculate_skill_gap(weak, jd).score,
            calculate_skill_gap(strong, jd).score,
        )

    def test_mysql_is_related_not_exact_for_postgresql(self):
        resume = "Database experience with MySQL."
        jd = "Required: PostgreSQL"
        res = calculate_skill_gap(resume, jd)
        self.assertEqual(len(res.matched_skills), 0)
        self.assertEqual(len(res.related_skills), 1)
        self.assertEqual(res.related_skills[0]["name"], "PostgreSQL")
        self.assertEqual(res.related_skills[0]["related_to"], "MySQL")
        self.assertEqual(res.score, 50)

    def test_missing_skill_uses_not_found_phrasing(self):
        res = calculate_skill_gap("Python developer", "Required: Kubernetes")
        self.assertEqual(len(res.missing_skills), 1)
        self.assertIn("not found in the submitted resume", res.missing_skills[0]["evidence"].lower())

    def test_duplicates_and_aliases_are_normalized(self):
        resume = "React, ReactJS, React.js, Postgres, psql"
        jd = "Required: React, React.js, PostgreSQL, postgres"
        res = calculate_skill_gap(resume, jd)
        self.assertEqual(len(res.jd_skills), 2)
        self.assertEqual(len(res.resume_skills), 2)
        self.assertEqual(res.score, 100)

    def test_empty_inputs_handled_safely(self):
        res = calculate_skill_gap("", "")
        self.assertEqual(res.score, 0)
        self.assertEqual(res.jd_skills, [])
        self.assertEqual(res.resume_skills, [])

    def test_word_boundary_prevents_false_positives(self):
        skills = extract_skills("This is a good copy of my report.")
        names = {s["name"] for s in skills}
        self.assertNotIn("Go", names)
        self.assertNotIn("Python", names)

    def test_weighted_formula_mandatory_preferred_optional(self):
        resume = "Python, React"
        jd = """
        Required:
        - Python
        Preferred:
        - React
        Optional:
        - Docker
        """
        cfg = ScoringConfig(
            exact_match_value=1.0,
            related_match_value=0.5,
            missing_match_value=0.0,
            mandatory_weight=2.0,
            preferred_weight=1.0,
            optional_weight=0.5,
        )
        res = calculate_skill_gap(resume, jd, config=cfg)
        # Earned: 2.0 (Python) + 1.0 (React) = 3.0; Total: 2.0 + 1.0 + 0.5 = 3.5 -> 85.71% -> 86
        self.assertEqual(res.score, 86)


class TestAdvisoryValidation(unittest.TestCase):
    def test_url_sanitization(self):
        self.assertEqual(
            sanitize_url("https://docs.docker.com/get-started/"),
            "https://docs.docker.com/get-started/",
        )
        self.assertEqual(sanitize_url("javascript:alert(1)"), "")
        self.assertEqual(sanitize_url("not-a-valid-url"), "")
        self.assertEqual(sanitize_url(""), "")

    def test_certification_url_validated_by_pydantic(self):
        bad = CertificationRecommendationItem(
            name="Test Cert",
            provider="Test Org",
            official_url="javascript:evil()",
        )
        self.assertEqual(bad.official_url, "")
        good = CertificationRecommendationItem(
            name="AWS Certified Cloud Practitioner",
            provider="AWS",
            official_url="https://aws.amazon.com/certification/",
        )
        self.assertEqual(good.official_url, "https://aws.amazon.com/certification/")

    def test_fallback_advisory_is_valid_and_preserves_python_score(self):
        scoring = calculate_skill_gap(
            "Skills: Python, MySQL",
            "Required: Python, PostgreSQL, Docker",
        )
        advisory = build_fallback_advisory(scoring, "Backend Engineer", "unit test")
        validated = AdvisoryReport.model_validate(advisory.model_dump())
        self.assertIn(f"{scoring.score}%", validated.overall_review)
        self.assertEqual(len(validated.thirty_day_roadmap), 4)


if __name__ == "__main__":
    unittest.main()
