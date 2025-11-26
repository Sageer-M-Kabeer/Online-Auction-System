from django.core.management.base import BaseCommand
from recommendations.services.rule_comparison import rule_comparison_service
import json

class Command(BaseCommand):
    help = 'Generate and compare rule sets for seller recommendations'
    
    def add_arguments(self, parser):
        parser.add_argument(
            '--export',
            type=str,
            help='Export results to JSON file'
        )
    
    def handle(self, *args, **options):
        self.stdout.write('Generating rule comparison analysis...')
        
        # Generate comparison
        comparison_results = rule_comparison_service.generate_comparison_rules()
        
        # Display summary
        summary = comparison_results.get('summary', {})
        self.stdout.write(self.style.SUCCESS('\n=== RULE COMPARISON SUMMARY ==='))
        
        for rule_set, metrics in summary.items():
            self.stdout.write(
                f"{rule_set}: {metrics['rule_count']} rules, "
                f"Avg Confidence: {metrics['avg_confidence']:.1f}%, "
                f"Avg Support: {metrics['avg_support']:.1f}%"
            )
        
        # Performance evaluation
        self.stdout.write('\n' + self.style.SUCCESS('=== PERFORMANCE EVALUATION ==='))
        performance_results = rule_comparison_service.compare_rule_performance()
        
        best_performing = performance_results.get('best_performing', {})
        self.stdout.write(
            f"Best performing: {best_performing.get('rule_set')} "
            f"(Score: {best_performing.get('score', 0):.1f})"
        )
        
        # Export if requested
        if options['export']:
            with open(options['export'], 'w') as f:
                json.dump(comparison_results, f, indent=2)
            self.stdout.write(self.style.SUCCESS(f'Results exported to {options["export"]}'))
        
        self.stdout.write(self.style.SUCCESS('Rule analysis completed!'))