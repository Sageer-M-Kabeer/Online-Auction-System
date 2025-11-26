from rest_framework import serializers
from users.models import User
from profiles.models import UserProfile
from auctions.models import Auction

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            'is_seller_verified', 
            'seller_rating', 
            'total_reviews', 
            'seller_status',
            'profile_picture'
        ]

class SellerSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    total_auctions = serializers.SerializerMethodField()
    success_rate = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'profile',
            'total_auctions',
            'success_rate'
        ]
    
    def get_total_auctions(self, obj):
        return obj.auctions.count()
    
    def get_success_rate(self, obj):
        total_auctions = obj.auctions.count()
        if total_auctions == 0:
            return 0
        successful_auctions = obj.auctions.filter(bids__isnull=False).distinct().count()
        return round((successful_auctions / total_auctions) * 100, 2)

class RecommendedSellerSerializer(serializers.Serializer):
    seller = SellerSerializer()
    score = serializers.FloatField()
    matching_rules_count = serializers.IntegerField()
    recommendation_reasons = serializers.ListField(
        child=serializers.CharField()
    )

class AssociationRuleSerializer(serializers.Serializer):
    antecedent = serializers.ListField(child=serializers.CharField())
    consequent = serializers.ListField(child=serializers.CharField())
    support = serializers.FloatField()
    confidence = serializers.FloatField()
    lift = serializers.FloatField()

class SellerAnalyticsSerializer(serializers.Serializer):
    total_sellers = serializers.IntegerField()
    verified_sellers = serializers.IntegerField()
    high_rated_sellers = serializers.IntegerField()
    average_rating = serializers.FloatField()
    status_distribution = serializers.DictField()