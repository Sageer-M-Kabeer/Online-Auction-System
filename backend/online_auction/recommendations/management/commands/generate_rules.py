from django.core.management.base import BaseCommand
from django.core.cache import cache
import json
from datetime import datetime

class Command(BaseCommand):
    help = 'Generate and cache association rules for recommendations'
    
    def add_arguments(self, parser):
        parser.add_argument(
            '--min-support',
            type=float,
            default=2.0,
            help='Minimum support percentage for rules'
        )
        parser.add_argument(
            '--min-confidence',
            type=float,
            default=60.0,
            help='Minimum confidence percentage for rules'
        )
    
    def handle(self, *args, **options):
        self.stdout.write('Generating enhanced association rules...')
        
        try:
            # Import the class directly
            from recommendations.services.rule_generation import EnhancedRuleGeneration
            
            # Create instance with parameters
            rule_generator = EnhancedRuleGeneration(
                min_support=options['min_support'],
                min_confidence=options['min_confidence']
            )
            
            # Generate rules
            rules = rule_generator.generate_comprehensive_rules()
            
            # Cache rules
            cache.set('enhanced_association_rules', rules, 86400)  # 24 hours
            cache.set('rules_last_updated', datetime.now().isoformat(), 86400)
            
            # Save to file for analysis
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f'recommendation_rules_{timestamp}.json'
            
            with open(filename, 'w') as f:
                json.dump(rules, f, indent=2)
            
            self.stdout.write(
                self.style.SUCCESS(
                    f'Successfully generated {len(rules)} rules. '
                    f'Saved to {filename}'
                )
            )
            
            # Print rule summary
            self.print_rule_summary(rules)
            
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error generating rules: {str(e)}')
            )
            import traceback
            self.stdout.write(traceback.format_exc())
    
    def print_rule_summary(self, rules):
        """Print summary of generated rules"""
        if not rules:
            self.stdout.write(self.style.WARNING('No rules generated'))
            return
            
        rule_types = {}
        avg_confidence = sum(r['confidence'] for r in rules) / len(rules)
        avg_support = sum(r['support'] for r in rules) / len(rules)
        avg_lift = sum(r['lift'] for r in rules) / len(rules)
        
        for rule in rules:
            rule_type = rule.get('rule_type', 'unknown')
            rule_types[rule_type] = rule_types.get(rule_type, 0) + 1
        
        self.stdout.write('\n=== RULE GENERATION SUMMARY ===')
        self.stdout.write(f"Total Rules: {len(rules)}")
        self.stdout.write(f"Average Confidence: {avg_confidence:.1f}%")
        self.stdout.write(f"Average Support: {avg_support:.1f}%")
        self.stdout.write(f"Average Lift: {avg_lift:.2f}")
        
        self.stdout.write('\nRule Types Distribution:')
        for rule_type, count in rule_types.items():
            self.stdout.write(f"  {rule_type}: {count} rules")