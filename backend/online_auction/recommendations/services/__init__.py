# This file makes services a Python package
from .rule_generation import EnhancedRuleGeneration
from .recommendation_service import EnhancedRecommendationService

# Create global instances
enhanced_rule_generation = EnhancedRuleGeneration()
enhanced_recommendation_service = EnhancedRecommendationService()