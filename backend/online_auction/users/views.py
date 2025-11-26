from rest_framework import generics, serializers
from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework import status
from django.utils.timezone import now
from datetime import timedelta
from .utils import send_otp_email
from .serializers import ChangePasswordSerializer, ForgotPasswordSerializer, ResendOTPSerializer, ResetPasswordSerializer, UserCreateSerializer, UserLoginSerializer, UserVerificationSerializer, VerifyOTPSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import User, UserVerification



class UserRegisterView(generics.CreateAPIView):
    serializer_class = UserCreateSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                "message": "User created successfully.",
                "user": {
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "phone_number": user.phone_number,
                    "otp": user.email_otp,
                },
            },
            status=status.HTTP_201_CREATED,
        )

class UserLoginView(generics.GenericAPIView):
    serializer_class = UserLoginSerializer
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=200)

class ChangePasswordView(generics.UpdateAPIView):
    serializer_class = ChangePasswordSerializer
    permission_classes = [IsAuthenticated]

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = request.user
        user.set_password(serializer.validated_data["new_password"])
        user.save()

        return Response({"message": "Password changed successfully."})

class ForgotPasswordView(generics.GenericAPIView):
    serializer_class = ForgotPasswordSerializer
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "OTP sent to your email."}, status=200)


class ResetPasswordView(generics.GenericAPIView):
    serializer_class = ResetPasswordSerializer
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Password reset successfully."}, status=200)


class ResendOTPView(generics.GenericAPIView):
    serializer_class = ResendOTPSerializer
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResendOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)

        # Generate new OTP and save to user
        otp = user.generate_otp()
        user.email_otp = otp
        # user.otp_created_at = user.get_otp_created_at()
        user.save()

        # Send OTP email
        send_otp_email(user)

        return Response({"message": "OTP resent successfully."})

class VerifyOTPView(generics.GenericAPIView):
    serializer_class = VerifyOTPSerializer
    permission_classes = [AllowAny]
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        otp = serializer.validated_data["otp"]

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)

        # Check OTP
        if user.email_otp != otp:
            return Response({"error": "Invalid OTP"}, status=400)

        # Check expiry (10 minutes)
        if now() > user.otp_created_at + timedelta(minutes=10):
            return Response({"error": "OTP expired"}, status=400)

        user.is_email_verified = True
        user.email_otp = None
        user.save()

        return Response({"message": "Email verified successfully!"})




class UserVerificationCreateView(generics.CreateAPIView):
    serializer_class = UserVerificationSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        user = self.request.user

        # Block multiple pending or approved
        existing = UserVerification.objects.filter(
            user=user,
            status__in=["pending", "approved"]
        ).exists()

        if existing:
            raise serializers.ValidationError(
                {"error": "You already have a pending or approved verification. You cannot submit another."}
            )

        serializer.save(user=user)

class SellerVerificationCheckView(generics.RetrieveAPIView):
    """
    Checks if the logged-in user is verified.
    Response:
    {
        "is_verified": true/false
    }
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        profile = request.user.profile
        
        return Response({
            "is_verified": profile.is_seller_verified
        })
