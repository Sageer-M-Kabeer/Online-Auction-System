from django.utils import timezone
from rest_framework import serializers
from .models import PasswordResetOTP, User, UserVerification
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
import random
from django.core.mail import send_mail
from .utils import send_otp_email





class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["email", "first_name", "last_name", "phone_number", "password"]

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered.")
        return value

    def validate_phone_number(self, value):
        if User.objects.filter(phone_number=value).exists():
            raise serializers.ValidationError("Phone number already registered.")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")

        # Create user
        user = User(**validated_data)
        user.set_password(password)

        # Generate OTP
        otp = str(random.randint(100000, 999999))
        user.email_otp = otp
        user.otp_created_at = timezone.now()
        user.is_email_verified = False

        user.save()

        # SEND OTP EMAIL
        send_otp_email(user)

        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        user = authenticate(email=email, password=password)

        if not user:
            raise serializers.ValidationError("Invalid email or password.")

        if not user.is_active:
            raise serializers.ValidationError("Account is disabled.")

        # Check if email is verified (using the boolean field)
        if not user.is_email_verified:  # This checks if False
            # Generate OTP
            otp = str(random.randint(100000, 999999))
            
            # Store OTP on user model
            user.email_otp = otp
            user.otp_created_at = timezone.now()
            user.save()

            # Send OTP email
            send_otp_email(user)
            
            raise serializers.ValidationError(
                "Email not verified. A verification OTP has been sent to your email."
            )

        # generate tokens
        refresh = RefreshToken.for_user(user)

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": str(user.id),
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "phone_number": user.phone_number,
                'is_email_verified': user.is_email_verified,
                'is_seller_verified': user.profile.is_seller_verified,  # This will be True here
            }
        }

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField()
    new_password = serializers.CharField(min_length=6)

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect.")
        return value

    def validate(self, attrs):
        if attrs["old_password"] == attrs["new_password"]:
            raise serializers.ValidationError("New password cannot be the same as old password.")
        return attrs
    
class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("No account found with this email.")
        return value

    def save(self):
        email = self.validated_data["email"]
        user = User.objects.get(email=email)

        # generate 6-digit OTP
        code = str(random.randint(100000, 999999))

        # store OTP
        PasswordResetOTP.objects.create(user=user, code=code)

        # send OTP email
        send_mail(
            subject="Your Password Reset OTP",
            message=f"Your OTP Code is {code}. It expires in 10 minutes.",
            from_email="noreply@example.com",
            to=[user.email],
        )

        return user
    
class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    new_password = serializers.CharField(min_length=6)

    def validate(self, attrs):
        email = attrs["email"]
        otp = attrs["otp"]

        user = User.objects.filter(email=email).first()
        if not user:
            raise serializers.ValidationError("Invalid email.")

        otp_obj = PasswordResetOTP.objects.filter(user=user, code=otp).last()
        if not otp_obj:
            raise serializers.ValidationError("Invalid OTP.")

        if otp_obj.is_expired():
            raise serializers.ValidationError("OTP expired. Request a new one.")

        return attrs

    def save(self):
        user = User.objects.get(email=self.validated_data["email"])
        user.set_password(self.validated_data["new_password"])
        user.save()
        return user



class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)

class ResendOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()

class UserVerificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserVerification
        fields = [
            "id",
            "user",
            "full_legal_name",
            "id_type",
            "id_number",
            "front_of_id",
            "back_of_id",
            "selfie_with_id",
            "phone_number",
            "physical_address",
            "status",
            "is_verified",
            "submitted_at",
            "reviewed_at",
        ]
        read_only_fields = ["id", "status", "is_verified", "submitted_at", "reviewed_at", "user"]

    def create(self, validated_data):
        # REMOVE user here — it's added in the view
        return UserVerification.objects.create(**validated_data)
