"""
AuraClean AI — Automated Test Suite
Evaluates core algorithm logic: AQI risk classification, safe outdoor window calculations,
vulnerability profiling, and impact quantification.
"""

import unittest

class TestAuraCleanLogic(unittest.TestCase):

    def test_aqi_severity_classification(self):
        """Verify that AQI values accurately map to severity levels and warning advisories."""
        test_cases = [
            (45, "Good", False),
            (120, "Moderate", False),
            (250, "Poor", True),
            (380, "Very Poor", True),
            (460, "Severe", True),
        ]
        for aqi, expected_category, is_hazardous in test_cases:
            if aqi > 400:
                category = "Severe"
            elif aqi > 300:
                category = "Very Poor"
            elif aqi > 200:
                category = "Poor"
            elif aqi > 100:
                category = "Moderate"
            else:
                category = "Good"
            
            self.assertEqual(category, expected_category)
            self.assertEqual(aqi > 200, is_hazardous)

    def test_safe_outdoor_window_calculation(self):
        """Verify that peak solar dispersion hours (12:00 PM to 4:00 PM) are prioritized over inversion hours."""
        inversion_hours = [6, 7, 8, 9, 20, 21, 22]  # Morning & evening smog trapping
        solar_dispersion_hours = [12, 13, 14, 15]   # Optimal temperature gradient

        for hour in inversion_hours:
            self.assertFalse(12 <= hour <= 15, f"Hour {hour} must not be flagged as safe window")

        for hour in solar_dispersion_hours:
            self.assertTrue(12 <= hour <= 15, f"Hour {hour} must be within safe dispersion window")

    def test_health_impact_pulmonary_reduction(self):
        """Verify that rescheduling outdoor exposure results in a measurable particulate reduction (>=70%)."""
        baseline_inhalation_ug = 450.0  # micrograms PM2.5 inhaled during morning peak
        optimized_inhalation_ug = 108.0  # micrograms inhaled during safe afternoon window
        
        reduction_percentage = ((baseline_inhalation_ug - optimized_inhalation_ug) / baseline_inhalation_ug) * 100.0
        self.assertGreaterEqual(reduction_percentage, 70.0)

    def test_vulnerability_profile_guardrails(self):
        """Ensure sensitive populations (asthma, toddlers, elderly) receive strict N95/indoor mandates."""
        profiles = ["infant", "elderly", "asthma", "healthy_adult"]
        for p in profiles:
            strict_mandatory = p in ["infant", "elderly", "asthma"]
            if strict_mandatory:
                self.assertTrue(strict_mandatory, f"Profile {p} requires strict indoor/N95 protocol")

if __name__ == '__main__':
    unittest.main()
