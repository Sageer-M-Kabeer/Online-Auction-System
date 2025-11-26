from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, UserVerification
from django.utils.html import format_html


class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ("email", "first_name", "last_name", "phone_number", "is_staff","is_email_verified","email_otp")
    list_filter = ("is_staff", "is_superuser", "is_active","is_email_verified")

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal Info", {"fields": ("first_name", "last_name", "phone_number")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser","is_email_verified", "groups", "user_permissions")}),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "first_name", "last_name", "phone_number", "password1", "password2", "is_staff", "is_active"),
        }),
    )

    search_fields = ("email", "first_name", "last_name", "phone_number")
    ordering = ("email",)

from django.contrib import admin
from django.urls import path, reverse
from django.shortcuts import redirect
from django.contrib import messages
from django.utils.html import format_html
from django.utils.safestring import mark_safe

from .models import UserVerification


@admin.register(UserVerification)
class UserVerificationAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "full_legal_name",
        "id_type",
        "id_number",
        "phone_number",
        "status",
        "is_verified",
        "submitted_at",
    )

    list_filter = ("status", "id_type", "submitted_at")
    search_fields = ("user__email", "full_legal_name", "id_number", "phone_number")

    readonly_fields = (
        "submitted_at",
        "reviewed_at",
        "preview_front_id",
        "preview_back_id",
        "preview_selfie",
        "admin_actions",
    )

    fieldsets = (
        ("User Info", {
            "fields": ("user", "full_legal_name", "admin_actions")
        }),
        ("Identification", {
            "fields": (
                "id_type",
                "id_number",
                "front_of_id",
                "preview_front_id",
                "back_of_id",
                "preview_back_id",
                "selfie_with_id",
                "preview_selfie",
            )
        }),
        ("Contact Info", {
            "fields": ("phone_number", "physical_address")
        }),
        ("Verification Status", {
            "fields": ("status", "is_verified", "submitted_at", "reviewed_at")
        }),
    )

    # ---------------------------------------------------------------------
    # IMAGE PREVIEWS
    # ---------------------------------------------------------------------
    def preview_front_id(self, obj):
        if obj.front_of_id:
            return format_html('<img src="{}" width="250" />', obj.front_of_id.url)
        return "No Image"
    preview_front_id.short_description = "Front of ID"

    def preview_back_id(self, obj):
        if obj.back_of_id:
            return format_html('<img src="{}" width="250" />', obj.back_of_id.url)
        return "No Image"
    preview_back_id.short_description = "Back of ID"

    def preview_selfie(self, obj):
        if obj.selfie_with_id:
            return format_html('<img src="{}" width="250" />', obj.selfie_with_id.url)
        return "No Image"
    preview_selfie.short_description = "Selfie with ID"

    # ---------------------------------------------------------------------
    # BUTTONS INSIDE THE ADMIN DETAIL PAGE
    # ---------------------------------------------------------------------
    def admin_actions(self, obj):
        if not obj:
            return ""

        approve_url = reverse("admin:verification-approve", args=[obj.id])
        reject_url = reverse("admin:verification-reject", args=[obj.id])

        return mark_safe(f"""
            <a href="{approve_url}" 
               style="padding:8px 15px;background:#28a745;color:white;
                      border-radius:5px;margin-right:10px;text-decoration:none;">
                Approve
            </a>

            <a href="{reject_url}" 
               style="padding:8px 15px;background:#dc3545;color:white;
                      border-radius:5px;text-decoration:none;">
                Reject
            </a>
        """)
    admin_actions.short_description = "Actions"

    # ---------------------------------------------------------------------
    # CUSTOM URLS FOR APPROVE / REJECT ACTIONS
    # ---------------------------------------------------------------------
    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "<uuid:verification_id>/approve/",
                self.admin_site.admin_view(self.approve_view),
                name="verification-approve",
            ),
            path(
                "<uuid:verification_id>/reject/",
                self.admin_site.admin_view(self.reject_view),
                name="verification-reject",
            ),
        ]
        return custom_urls + urls

    # ---------------------------------------------------------------------
    # APPROVE / REJECT HANDLERS
    # ---------------------------------------------------------------------
    def approve_view(self, request, verification_id):
        verification = UserVerification.objects.get(id=verification_id)
        verification.status = "approved"
        verification.save()
        messages.success(request, "User verification approved successfully!")
        return redirect(
            reverse("admin:users_userverification_change", args=[verification_id])
        )

    def reject_view(self, request, verification_id):
        verification = UserVerification.objects.get(id=verification_id)
        verification.status = "rejected"
        verification.save()
        messages.error(request, "User verification rejected.")
        return redirect(
            reverse("admin:users_userverification_change", args=[verification_id])
        )




admin.site.register(User, CustomUserAdmin)
# admin.site.register(UserVerification)
