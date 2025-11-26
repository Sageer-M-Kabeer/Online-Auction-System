import random
from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser, BaseUserManager, PermissionsMixin
)
from django.utils.translation import gettext_lazy as _
from django.core.validators import RegexValidator
import uuid
from django.conf import settings
from django.utils import timezone



# ---------------------------
# Custom User Manager
# ---------------------------
class UserManager(BaseUserManager):
    def create_user(self, email, first_name, last_name, phone_number, password=None, **extra_fields):
        if not email:
            raise ValueError("Users must have an email address")

        email = self.normalize_email(email)

        user = self.model(
            email=email,
            first_name=first_name,
            last_name=last_name,
            phone_number=phone_number,
            **extra_fields
        )
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, first_name, last_name, phone_number, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)

        if not extra_fields.get('is_staff'):
            raise ValueError("Superuser must have is_staff=True.")
        if not extra_fields.get('is_superuser'):
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, first_name, last_name, phone_number, password, **extra_fields)


# ---------------------------
# Custom User Model
# ---------------------------
class User(AbstractBaseUser, PermissionsMixin):
    """Fully Custom User Model Using Email Instead of Username"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    first_name = models.CharField(_('first name'), max_length=150)
    last_name = models.CharField(_('last name'), max_length=150)

    email = models.EmailField(_('email address'), unique=True)

    # Nigerian phone number validation: +234 + 10 digits
    phone_regex = RegexValidator(
        regex=r'^\+234\d{10}$',
        message="Phone number must be formatted as +234XXXXXXXXXX (14 characters)."
    )
    phone_number = models.CharField(
        _('phone number'),
        validators=[phone_regex],
        max_length=14,
        unique=True
    )

    # Permissions
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    date_joined = models.DateTimeField(auto_now_add=True)

    # OTP fields
    is_email_verified = models.BooleanField(default=False)
    email_otp = models.CharField(max_length=6, blank=True, null=True)
    otp_created_at = models.DateTimeField(null=True, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name", "phone_number"]

    objects = UserManager()

    class Meta:
        db_table = "users"
        ordering = ["-date_joined"]
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}"

    def get_short_name(self):
        return self.first_name
    
    def generate_otp(self):
        """Generate 6-digit OTP"""
        self.otp = f"{random.randint(100000, 999999)}"
        self.save()
        return self.otp

    
class PasswordResetOTP(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)

    def is_expired(self):
        from datetime import timedelta, datetime
        return (datetime.now() - self.created_at).seconds > 600  # 10 minutes
    def __str__(self):
        return f"OTP for {self.user.email} - Code: {self.code}"
    


class UserVerification(models.Model):

    ID_TYPES = [
        ("national_id", "National ID"),
        ("passport", "Passport"),
        ("voters_card", "Voter's Card"),
        ("drivers_license", "Driver's License"),
    ]

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="verifications"
    )
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    full_legal_name = models.CharField(max_length=255)
    id_type = models.CharField(max_length=20, choices=ID_TYPES)
    id_number = models.CharField(max_length=100)

    front_of_id = models.ImageField(upload_to="verifications/ids/front/")
    back_of_id = models.ImageField(upload_to="verifications/ids/back/")
    selfie_with_id = models.ImageField(upload_to="verifications/selfies/")

    phone_number = models.CharField(max_length=20)
    physical_address = models.TextField()

    # NEW FIELDS
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="pending"
    )
    is_verified = models.BooleanField(default=False)

    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    def save(self, *args, **kwargs):
        """
        If admin changes status to APPROVED:
        - mark verification as true
        - update user.profile.is_seller_verified = True
        """
        # Detect if status changed to approved
        if self.status == "approved":
            self.is_verified = True
            self.reviewed_at = timezone.now()

            # Update user's profile (assuming User has OneToOne Profile)
            if hasattr(self.user, "profile"):
                self.user.profile.is_seller_verified = True
                self.user.profile.save()

        # If rejected
        if self.status == "rejected":
            self.is_verified = False
            self.reviewed_at = timezone.now()

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Verification for {self.user.email or self.user.username}"

