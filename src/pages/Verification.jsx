import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthNavbar from '../components/AuthNavbar';

const Verification = () => {
  const [verificationStep, setVerificationStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    idType: '',
    idNumber: '',
    idFront: null,
    idBack: null,
    selfie: null,
    phoneNumber: '',
    address: '',
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileUpload = (name, file) => {
    setFormData({ ...formData, [name]: file });
  };

  const nextStep = () => setVerificationStep((prev) => prev + 1);
  const prevStep = () => setVerificationStep((prev) => prev - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("access");

    if (!token) {
      alert("You must be logged in.");
      return;
    }

    setLoading(true);

    const form = new FormData();
    form.append("full_legal_name", formData.fullName);
    form.append("id_type", formData.idType);
    form.append("id_number", formData.idNumber);
    form.append("front_of_id", formData.idFront);
    form.append("back_of_id", formData.idBack);
    form.append("selfie_with_id", formData.selfie);
    form.append("phone_number", formData.phoneNumber);
    form.append("physical_address", formData.address);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/users/submit/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: form,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Submission failed.");
        setLoading(false);
        return;
      }

      alert("Verification submitted successfully!");
      setLoading(false);

    } catch (error) {
      console.log(error);
      alert("Network error. Try again.");
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center mb-2">
          <i className="bx bx-shield-quarter text-blue-600 text-xl mr-2"></i>
          <h3 className="font-semibold text-blue-800">Identity Verification Required</h3>
        </div>
        <p className="text-blue-700 text-sm">
          To post auctions on Jiji, we need to verify your identity.
        </p>
      </div>

      <div className="space-y-4">
        <InputField
          label="Full Legal Name"
          name="fullName"
          type="text"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Enter your full name"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ID Type *</label>
          <select
            name="idType"
            value={formData.idType}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          >
            <option value="">Select ID Type</option>
            <option value="national_id">National ID</option>
            <option value="passport">Passport</option>
            <option value="drivers_license">Driver's License</option>
            <option value="voters_card">Voter's Card</option>
          </select>
        </div>

        <InputField
          label="ID Number"
          name="idNumber"
          type="text"
          value={formData.idNumber}
          onChange={handleChange}
          placeholder="Enter your ID number"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center mb-2">
          <i className="bx bx-camera text-yellow-600 text-xl mr-2"></i>
          <h3 className="font-semibold text-yellow-800">Document Upload</h3>
        </div>
        <p className="text-yellow-700 text-sm">
          Upload clear photos of your documents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FileUpload
          label="Front of ID"
          name="idFront"
          file={formData.idFront}
          onFileChange={handleFileUpload}
          accept="image/*"
        />

        <FileUpload
          label="Back of ID"
          name="idBack"
          file={formData.idBack}
          onFileChange={handleFileUpload}
          accept="image/*"
        />
      </div>

      <div className="mt-4">
        <FileUpload
          label="Selfie with ID"
          name="selfie"
          file={formData.selfie}
          onFileChange={handleFileUpload}
          accept="image/*"
          description="Take a selfie holding your ID next to your face."
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center mb-2">
          <i className="bx bx-home text-green-600 text-xl mr-2"></i>
          <h3 className="font-semibold text-green-800">Contact Information</h3>
        </div>
        <p className="text-green-700 text-sm">
          This helps us verify your location.
        </p>
      </div>

      <InputField
        label="Phone Number"
        name="phoneNumber"
        type="tel"
        value={formData.phoneNumber}
        onChange={handleChange}
        placeholder="Enter your phone number"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Physical Address *</label>
        <textarea
          name="address"
          rows="3"
          value={formData.address}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          placeholder="Enter your complete address"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar />

      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-8 px-4">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-md overflow-hidden">

          <div className="bg-green-600 py-6 px-6">
            <h2 className="text-2xl font-bold text-white text-center">Seller Verification</h2>
            <p className="text-green-100 text-center mt-2">Step {verificationStep} of 3</p>
          </div>

          <div className="bg-gray-200 h-2">
            <div
              className="bg-green-600 h-2 transition-all"
              style={{ width: `${(verificationStep / 3) * 100}%` }}
            />
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {verificationStep === 1 && renderStep1()}
            {verificationStep === 2 && renderStep2()}
            {verificationStep === 3 && renderStep3()}

            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
              {verificationStep > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-6 py-3 border border-gray-300 rounded-lg"
                >
                  Back
                </button>
              ) : (
                <Link
                  to="/"
                  className="px-6 py-3 border border-gray-300 rounded-lg"
                >
                  Home
                </Link>
              )}

              {verificationStep < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg"
                >
                  {loading ? "Submitting..." : "Submit Verification"}
                </button>
              )}
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, name, type, value, onChange, placeholder }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label} *</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
      placeholder={placeholder}
      required
    />
  </div>
);

const FileUpload = ({ label, name, file, onFileChange, accept, description }) => {
  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      onFileChange(name, selectedFile);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label} *</label>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-green-400">
        <input
          type="file"
          id={name}
          name={name}
          onChange={handleFileSelect}
          accept={accept}
          className="hidden"
        />

        <label htmlFor={name} className="cursor-pointer block">
          {file ? (
            <div className="text-green-600">
              <i className="bx bx-check-circle text-3xl mb-2"></i>
              <p className="font-medium">{file.name}</p>
              <p className="text-sm text-gray-500">Click to change</p>
            </div>
          ) : (
            <div className="text-gray-500">
              <i className="bx bx-cloud-upload text-3xl mb-2"></i>
              <p className="font-medium">Click to upload</p>
              <p className="text-sm">or drag and drop</p>
            </div>
          )}
        </label>
      </div>

      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
  );
};

export default Verification;
