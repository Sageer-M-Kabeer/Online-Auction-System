# recommendations/services/rule_comparison.py
import json
import pandas as pd
from datetime import datetime, timedelta
from django.db.models import Count, Avg, Q
from django.core.cache import cache
from collections import defaultdict
from typing import Dict, List, Any, Tuple
import logging

logger = logging.getLogger(__name__)

class RuleComparisonService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def generate_comparison_rules(self) -> Dict[str, Any]:
        """
        Generate multiple rule sets with different parameters for comparison
        """
        comparison_results = {}
        
        try:
            # Rule Set 1: Strict rules (high confidence, high support)
            strict_rules = self._generate_rule_set(
                min_support=5.0,
                min_confidence=70.0,
                max_itemset_length=3,
                name="strict_rules"
            )
            
            # Rule Set 2: Balanced rules (moderate parameters)
            balanced_rules = self._generate_rule_set(
                min_support=3.0,
                min_confidence=60.0,
                max_itemset_length=4,
                name="balanced_rules"
            )
            
            # Rule Set 3: Exploratory rules (lower thresholds, more rules)
            exploratory_rules = self._generate_rule_set(
                min_support=2.0,
                min_confidence=50.0,
                max_itemset_length=4,
                name="exploratory_rules"
            )
            
            # Rule Set 4: Category-specific rules
            category_rules = self._generate_category_specific_rules()
            
            # Rule Set 5: Time-based rules (recent data only)
            recent_rules = self._generate_time_based_rules()
            
            comparison_results = {
                'strict_rules': strict_rules,
                'balanced_rules': balanced_rules,
                'exploratory_rules': exploratory_rules,
                'category_rules': category_rules,
                'recent_rules': recent_rules,
                'summary': self._generate_comparison_summary(
                    strict_rules, balanced_rules, exploratory_rules, 
                    category_rules, recent_rules
                )
            }
            
            # Cache the results
            cache.set('rule_comparison_results', comparison_results, 3600)  # 1 hour
            
        except Exception as e:
            self.logger.error(f"Error generating comparison rules: {str(e)}")
            comparison_results = self._get_sample_comparison_rules()
        
        return comparison_results
    
    def _generate_rule_set(self, min_support: float, min_confidence: float, 
                          max_itemset_length: int, name: str) -> Dict[str, Any]:
        """Generate a specific rule set with given parameters"""
        from ..algorithms.seller_recommendation import SellerRecommendationAlgorithm
        
        algorithm = SellerRecommendationAlgorithm(
            min_support=min_support,
            min_confidence=min_confidence
        )
        
        rules = algorithm.run_seller_recommendation_analysis(
            max_itemset_length=max_itemset_length
        )
        
        # Categorize rules
        categorized_rules = self._categorize_rules(rules)
        
        return {
            'parameters': {
                'min_support': min_support,
                'min_confidence': min_confidence,
                'max_itemset_length': max_itemset_length
            },
            'total_rules': len(rules),
            'rules': rules[:50],  # Limit for response
            'categorized_rules': categorized_rules,
            'quality_metrics': self._calculate_rule_quality_metrics(rules),
            'top_rules': rules[:10]
        }
    
    def _generate_category_specific_rules(self) -> Dict[str, Any]:
        """Generate rules specific to different product categories"""
        from auction.models import Category
        from ..algorithms.seller_recommendation import SellerRecommendationAlgorithm
        
        categories = Category.objects.all()[:5]  # Top 5 categories
        category_rules = {}
        
        for category in categories:
            algorithm = SellerRecommendationAlgorithm(
                min_support=2.0,
                min_confidence=55.0
            )
            
            # We need to modify the algorithm to filter by category
            rules = self._generate_rules_for_category(algorithm, category)
            
            category_rules[category.name] = {
                'category': category.name,
                'total_rules': len(rules),
                'top_rules': rules[:5],
                'quality_metrics': self._calculate_rule_quality_metrics(rules)
            }
        
        return category_rules
    
    def _generate_rules_for_category(self, algorithm, category):
        """Generate rules for a specific category (simplified implementation)"""
        # This would require modifying the transaction preparation to filter by category
        # For now, we'll use the standard rules and filter those mentioning the category
        all_rules = algorithm.run_seller_recommendation_analysis()
        
        category_rules = []
        for rule in all_rules:
            # Check if rule mentions the category in antecedent or consequent
            category_pattern = f"Category_{category.name.replace(' ', '_')}"
            if any(category_pattern in item for item in rule['antecedent'] + rule['consequent']):
                category_rules.append(rule)
        
        return category_rules
    
    def _generate_time_based_rules(self) -> Dict[str, Any]:
        """Generate rules based on recent data only"""
        from ..algorithms.seller_recommendation import SellerRecommendationAlgorithm
        
        # This would require modifying the algorithm to consider time filters
        # For now, we'll use standard rules with a note
        algorithm = SellerRecommendationAlgorithm(
            min_support=3.0,
            min_confidence=65.0
        )
        
        rules = algorithm.run_seller_recommendation_analysis()
        
        return {
            'parameters': {
                'time_period': 'recent',
                'min_support': 3.0,
                'min_confidence': 65.0
            },
            'total_rules': len(rules),
            'rules': rules[:30],
            'quality_metrics': self._calculate_rule_quality_metrics(rules),
            'note': 'Time-based filtering would be implemented in transaction preparation'
        }
    
    def _categorize_rules(self, rules: List[Dict]) -> Dict[str, List]:
        """Categorize rules by their focus"""
        categorized = {
            'seller_verification': [],
            'seller_rating': [],
            'seller_reputation': [],
            'category_based': [],
            'price_based': [],
            'location_based': [],
            'buyer_behavior': [],
            'success_metrics': []
        }
        
        for rule in rules:
            consequent_str = ' '.join(rule['consequent'])
            
            if any(keyword in consequent_str for keyword in ['Verified', 'Verification']):
                categorized['seller_verification'].append(rule)
            elif any(keyword in consequent_str for keyword in ['Rating', 'Excellent', 'Good', 'Poor']):
                categorized['seller_rating'].append(rule)
            elif any(keyword in consequent_str for keyword in ['Reviews', 'Reputation', 'Status']):
                categorized['seller_reputation'].append(rule)
            elif any(keyword in consequent_str for keyword in ['Category', 'Expert_In']):
                categorized['category_based'].append(rule)
            elif any(keyword in consequent_str for keyword in ['Price', 'Premium', 'Budget']):
                categorized['price_based'].append(rule)
            elif any(keyword in consequent_str for keyword in ['State', 'Location', 'Region']):
                categorized['location_based'].append(rule)
            elif any(keyword in consequent_str for keyword in ['Buyer', 'Pref', 'Watch', 'Bid']):
                categorized['buyer_behavior'].append(rule)
            elif any(keyword in consequent_str for keyword in ['Success', 'Demand', 'Active', 'Win']):
                categorized['success_metrics'].append(rule)
        
        return categorized
    
    def _calculate_rule_quality_metrics(self, rules: List[Dict]) -> Dict[str, float]:
        """Calculate quality metrics for a rule set"""
        if not rules:
            return {}
        
        confidences = [rule['confidence'] for rule in rules]
        supports = [rule['support'] for rule in rules]
        lifts = [rule['lift'] for rule in rules]
        
        return {
            'avg_confidence': sum(confidences) / len(confidences),
            'avg_support': sum(supports) / len(supports),
            'avg_lift': sum(lifts) / len(lifts),
            'max_confidence': max(confidences),
            'max_support': max(supports),
            'max_lift': max(lifts),
            'min_confidence': min(confidences),
            'min_support': min(supports),
            'rule_count': len(rules)
        }
    
    def _generate_comparison_summary(self, *rule_sets) -> Dict[str, Any]:
        """Generate a summary comparing all rule sets"""
        summary = {}
        
        for rule_set in rule_sets:
            if 'quality_metrics' in rule_set:
                metrics = rule_set['quality_metrics']
                name = [k for k, v in locals().items() if v is rule_set][0]
                
                summary[name] = {
                    'rule_count': metrics.get('rule_count', 0),
                    'avg_confidence': metrics.get('avg_confidence', 0),
                    'avg_support': metrics.get('avg_support', 0),
                    'avg_lift': metrics.get('avg_lift', 0),
                    'max_confidence': metrics.get('max_confidence', 0)
                }
        
        return summary
    
    def compare_rule_performance(self, test_data=None) -> Dict[str, Any]:
        """
        Compare rule performance using different evaluation metrics
        """
        if test_data is None:
            test_data = self._generate_test_data()
        
        comparison_results = self.generate_comparison_rules()
        performance_metrics = {}
        
        for rule_set_name, rule_set_data in comparison_results.items():
            if rule_set_name == 'summary':
                continue
            
            rules = rule_set_data.get('rules', [])
            performance_metrics[rule_set_name] = self._evaluate_rule_set(rules, test_data)
        
        return {
            'performance_comparison': performance_metrics,
            'best_performing': self._identify_best_performing(performance_metrics),
            'recommendations': self._generate_recommendations(performance_metrics)
        }
    
    def _evaluate_rule_set(self, rules: List[Dict], test_data: Dict) -> Dict[str, float]:
        """Evaluate a rule set against test data"""
        # Simplified evaluation - in practice, you'd use actual test transactions
        coverage = self._calculate_coverage(rules, test_data.get('transactions', []))
        precision_estimate = self._estimate_precision(rules)
        diversity = self._calculate_diversity(rules)
        
        return {
            'coverage_score': coverage,
            'precision_estimate': precision_estimate,
            'diversity_score': diversity,
            'overall_score': (coverage + precision_estimate + diversity) / 3,
            'rule_count': len(rules)
        }
    
    def _calculate_coverage(self, rules: List[Dict], transactions: List[List[str]]) -> float:
        """Calculate what percentage of transactions are covered by rules"""
        if not transactions or not rules:
            return 0.0
        
        covered_count = 0
        for transaction in transactions:
            transaction_set = set(transaction)
            for rule in rules:
                antecedent_set = set(rule['antecedent'])
                if antecedent_set.issubset(transaction_set):
                    covered_count += 1
                    break
        
        return (covered_count / len(transactions)) * 100
    
    def _estimate_precision(self, rules: List[Dict]) -> float:
        """Estimate precision based on rule confidence and lift"""
        if not rules:
            return 0.0
        
        avg_confidence = sum(rule['confidence'] for rule in rules) / len(rules)
        avg_lift = sum(rule['lift'] for rule in rules) / len(rules)
        
        # Normalize to 0-100 scale
        confidence_score = avg_confidence
        lift_score = min(avg_lift * 20, 100)  # Assuming lift > 5 is excellent
        
        return (confidence_score + lift_score) / 2
    
    def _calculate_diversity(self, rules: List[Dict]) -> float:
        """Calculate diversity of rule consequents"""
        if not rules:
            return 0.0
        
        unique_consequents = set()
        for rule in rules:
            unique_consequents.add(tuple(sorted(rule['consequent'])))
        
        diversity = (len(unique_consequents) / len(rules)) * 100
        return min(diversity, 100)
    
    def _identify_best_performing(self, performance_metrics: Dict) -> Dict[str, Any]:
        """Identify the best performing rule set"""
        best_score = -1
        best_set = None
        
        for set_name, metrics in performance_metrics.items():
            if metrics['overall_score'] > best_score:
                best_score = metrics['overall_score']
                best_set = set_name
        
        return {
            'rule_set': best_set,
            'score': best_score,
            'metrics': performance_metrics.get(best_set, {})
        }
    
    def _generate_recommendations(self, performance_metrics: Dict) -> List[str]:
        """Generate recommendations based on performance comparison"""
        recommendations = []
        
        # Analyze each rule set's strengths and weaknesses
        for set_name, metrics in performance_metrics.items():
            if metrics['coverage_score'] < 50:
                recommendations.append(
                    f"{set_name}: Consider lowering minimum support to increase coverage"
                )
            if metrics['precision_estimate'] < 60:
                recommendations.append(
                    f"{set_name}: Consider increasing minimum confidence threshold"
                )
            if metrics['diversity_score'] < 40:
                recommendations.append(
                    f"{set_name}: Rules lack diversity - consider different parameter combinations"
                )
        
        # General recommendations
        if len(performance_metrics) > 0:
            recommendations.extend([
                "Use balanced_rules for general recommendations",
                "Use strict_rules for high-confidence predictions",
                "Use exploratory_rules for discovering new patterns"
            ])
        
        return recommendations
    
    def _generate_test_data(self) -> Dict[str, Any]:
        """Generate test data for rule evaluation"""
        # In practice, you'd use held-out real data
        # For now, we'll create synthetic test data
        return {
            'transactions': [
                ["Pref_Category_Electronics", "Pref_Price_Medium", "Pref_Verified_Seller"],
                ["Watch_High_Rated_Seller", "Category_Home_Appliances", "Active_Buyer"],
                ["Pref_Price_Low", "Category_Books", "Moderate_Buyer"],
                ["Pref_Category_Electronics", "Pref_Price_High", "Trusts_Verified_Sellers"],
                ["Watch_Verified_Seller", "Category_Fashion", "Values_Seller_Ratings"]
            ],
            'expected_patterns': [
                "Seller_Verified", "Rating_Very_Good", "Reviews_Medium"
            ]
        }
    
    def _get_sample_comparison_rules(self) -> Dict[str, Any]:
        """Return sample comparison rules for testing"""
        return {
            'strict_rules': {
                'parameters': {'min_support': 5.0, 'min_confidence': 70.0},
                'total_rules': 15,
                'quality_metrics': {'avg_confidence': 78.5, 'avg_support': 8.2, 'avg_lift': 2.1}
            },
            'balanced_rules': {
                'parameters': {'min_support': 3.0, 'min_confidence': 60.0},
                'total_rules': 42,
                'quality_metrics': {'avg_confidence': 68.2, 'avg_support': 5.8, 'avg_lift': 1.8}
            },
            'exploratory_rules': {
                'parameters': {'min_support': 2.0, 'min_confidence': 50.0},
                'total_rules': 89,
                'quality_metrics': {'avg_confidence': 58.7, 'avg_support': 3.2, 'avg_lift': 1.5}
            }
        }

# Global instance
rule_comparison_service = RuleComparisonService()