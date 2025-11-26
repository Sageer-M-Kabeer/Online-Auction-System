from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import get_user_model
from django.db.models import Avg
from .models import UserProfile, UserFeedback
from .serializers import (
    UserProfileSerializer,
    UserFeedbackSerializer,
    ProfileStatisticsSerializer
)

User = get_user_model()


class UserProfileView(APIView):
    """Get & update user profile"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    def put(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)


class UserFeedbackView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """
        GET params:
        - user: get feedback RECEIVED by a user
        - reviewer: get feedback GIVEN by a user
        """
        user_id = request.query_params.get("user")
        reviewer_id = request.query_params.get("reviewer")

        if user_id:
            feedbacks = UserFeedback.objects.filter(user_id=user_id, is_visible=True)
        elif reviewer_id:
            feedbacks = UserFeedback.objects.filter(reviewer_id=reviewer_id, is_visible=True)
        else:
            feedbacks = UserFeedback.objects.filter(reviewer=request.user)

        serializer = UserFeedbackSerializer(feedbacks, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        required_fields = ["user", "rating", "comment"]

        missing = [field for field in required_fields if field not in request.data]
        if missing:
            return Response(
                {"error": f"Missing required fields: {', '.join(missing)}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = UserFeedbackSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():
            feedback = serializer.save()
            return Response(
                UserFeedbackSerializer(feedback).data,
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileStatisticsView(APIView):
    """Get feedback statistics for a user"""
    permission_classes = [AllowAny]

    def get(self, request, user_id=None):
        try:
            target_user = User.objects.get(id=user_id) if user_id else request.user
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)

        profile, _ = UserProfile.objects.get_or_create(user=target_user)

        feedbacks = UserFeedback.objects.filter(user=target_user, is_visible=True)

        total = feedbacks.count()
        pos = feedbacks.filter(feedback_type="positive").count()
        neg = feedbacks.filter(feedback_type="negative").count()
        neu = feedbacks.filter(feedback_type="neutral").count()

        positive_percentage = round((pos / total) * 100, 1) if total > 0 else 0

        stats = {
            "total_listings": 0,
            "total_sales": 0,
            "total_purchases": 0,
            "positive_feedback_count": pos,
            "negative_feedback_count": neg,
            "neutral_feedback_count": neu,
            "positive_percentage": positive_percentage,
            "average_rating": float(profile.seller_rating),
            "total_reviews": profile.total_reviews,
        }

        serializer = ProfileStatisticsSerializer(stats)
        return Response(serializer.data)
