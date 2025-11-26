# online_auction/profiles/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import UserProfile, UserFeedback

User = get_user_model()

class UserBasicSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'phone_number']

class UserProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)
    phone_number = serializers.CharField(source='user.phone_number', read_only=True)
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    join_date = serializers.SerializerMethodField(read_only=True)
    is_email_verified = serializers.BooleanField(source='user.is_email_verified', read_only=True)
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'phone_number', 'profile_picture', 'gender', 'location',
            'date_of_birth', 'is_seller_verified', 'seller_rating',
            'total_reviews', 'join_date', 'is_email_verified', 'seller_status'
        ]
        read_only_fields = ['id', 'seller_rating', 'total_reviews', 'join_date', 'seller_status']

    def get_join_date(self, obj):
        return obj.join_date

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if user_data:
            user = instance.user
            user.first_name = user_data.get('first_name', user.first_name)
            user.last_name = user_data.get('last_name', user.last_name)
            user.save()
        return super().update(instance, validated_data)

class UserFeedbackSerializer(serializers.ModelSerializer):

    class Meta:
        model = UserFeedback
        fields = "__all__"
        read_only_fields = ["reviewer", "feedback_type"]

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate(self, data):
        """Prevent users from creating feedback for themselves."""
        request = self.context.get("request")
        user_being_reviewed = data.get("user")
        
        if request and request.user == user_being_reviewed:
            raise serializers.ValidationError({
                "user": "You cannot create feedback for yourself."
            })
        
        return data

    def create(self, validated_data):
        """Automatically set reviewer & feedback_type based on rating, update if exists."""
        request = self.context.get("request")
        reviewer = request.user
        user_being_reviewed = validated_data.get("user")

        # Debug prints
        print(f"Request user: {reviewer}")
        print(f"Request user ID: {reviewer.id}")
        print(f"User being reviewed: {user_being_reviewed}")
        print(f"Validated data before: {validated_data}")

        # Determine feedback_type based on rating
        rating = validated_data["rating"]
        if rating in [1, 2]:
            feedback_type = "negative"
        elif rating == 3:
            feedback_type = "neutral"
        elif rating in [4, 5]:
            feedback_type = "positive"

        # Extract data for update_or_create
        comment = validated_data.get("comment", "")
        
        print(f"Using update_or_create with: user={user_being_reviewed}, reviewer={reviewer}")
        print(f"Defaults: rating={rating}, comment={comment}, feedback_type={feedback_type}")

        # Use update_or_create to handle the unique constraint
        try:
            feedback, created = UserFeedback.objects.update_or_create(
                user=user_being_reviewed,
                reviewer=reviewer,
                defaults={
                    'rating': rating,
                    'comment': comment,
                    'feedback_type': feedback_type
                }
            )
            
            action = "created" if created else "updated"
            print(f"Feedback {action} successfully: {feedback.id}")
            return feedback
            
        except Exception as e:
            print(f"Error in update_or_create: {e}")
            raise
class ProfileStatisticsSerializer(serializers.Serializer):
    total_listings = serializers.IntegerField(default=0)
    total_sales = serializers.IntegerField(default=0)
    total_purchases = serializers.IntegerField(default=0)
    positive_feedback_count = serializers.IntegerField(default=0)
    negative_feedback_count = serializers.IntegerField(default=0)
    neutral_feedback_count = serializers.IntegerField(default=0)
    positive_percentage = serializers.FloatField(default=0.0)
    average_rating = serializers.FloatField(default=0.0)
    total_reviews = serializers.IntegerField(default=0)
    seller_status = serializers.CharField(default='average')

class SellerReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.SerializerMethodField()

    class Meta:
        model = UserFeedback
        fields = [
            "id",
            "rating",
            "comment",
            "feedback_type",
            "reviewer_name",
            "created_at"
        ]

    def get_reviewer_name(self, obj):
        try:
            return obj.reviewer.get_full_name() or obj.reviewer.username
        except:
            return "Unknown User"

class SellerProfileInlineSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="profile.full_name", read_only=True)
    email = serializers.CharField(source="profile.email", read_only=True)
    join_date = serializers.CharField(source="profile.join_date", read_only=True)

    # Seller details
    is_verified = serializers.BooleanField(source="profile.is_seller_verified")
    rating = serializers.DecimalField(source="profile.seller_rating", max_digits=3, decimal_places=2)
    total_reviews = serializers.IntegerField(source="profile.total_reviews")
    seller_status = serializers.CharField(source="profile.seller_status")

    # Reviews list
    recent_reviews = serializers.SerializerMethodField()

    # Auction stats
    total_auctions = serializers.SerializerMethodField()
    successful_auctions = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "join_date",
            "is_verified",
            "rating",
            "seller_status",
            "total_reviews",
            "total_auctions",
            "successful_auctions",
            "recent_reviews",
        ]

    def get_total_auctions(self, obj):
        return obj.auctions.count()

    def get_successful_auctions(self, obj):
        return obj.auctions.filter(is_ended=True, bids__is_winning=True).distinct().count()

    def get_recent_reviews(self, obj):
        feedbacks = UserFeedback.objects.filter(
            user=obj,
            is_visible=True
        ).order_by("-created_at")[:10]

        return SellerReviewSerializer(feedbacks, many=True).data
