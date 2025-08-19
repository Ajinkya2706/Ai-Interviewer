'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown, Loader2, Building2, Clock, Target, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function JobInputs({ onSubmit, initialData = {} }) {
  const [companyName, setCompanyName] = useState(initialData.companyName || "");
  const [difficultyLevel, setDifficultyLevel] = useState(initialData.difficultyLevel || "");
  const [duration, setDuration] = useState(initialData.duration || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focusedField, setFocusedField] = useState("");
  const [formProgress, setFormProgress] = useState(0);

  // Calculate form progress
  useEffect(() => {
    const fields = [companyName, difficultyLevel, duration];
    const filledFields = fields.filter(field => field.trim() !== "").length;
    setFormProgress((filledFields / fields.length) * 100);
  }, [companyName, difficultyLevel, duration]);

  const handleInputData = async (e) => {
    e.preventDefault();

    if (!companyName) {
      toast.error("Please fill out company name");
      return;
    }
    if (!difficultyLevel) {
      toast.error("Please fill out difficulty level");
      return;
    }
    if (!duration) {
      toast.error("Please fill out duration");
      return;
    }

    if (isNaN(duration) || Number(duration) <= 0) {
      setError("Duration must be a valid positive number.");
      return;
    }
      
    setError("");
    setLoading(true);
    
    try {
      const response = await fetch("/api/interview/check-usage");
      const result = await response.json();
      
      console.log("check usage", result)

      const status = result?.state ?? false;

      console.log(typeof duration)
      console.log(typeof duration)
      const remaining_minutes = result?.data.remaining_minutes
      onSubmit(
        companyName.trim(),
        difficultyLevel,
        Number(duration),
        status,
        remaining_minutes
      );
    } catch (err) {
      setError("Something went wrong: " + (err?.message || String(err)));

    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'easy': return 'bg-green-100 text-green-700 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'hard': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getDifficultyIcon = (level) => {
    switch (level) {
      case 'easy': return '🌱';
      case 'medium': return '⚡';
      case 'hard': return '🔥';
      default: return '🎯';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Header Section */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full mb-4 shadow-lg">
          <Building2 className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-black-900 mb-2">Create Your Interview</h2>
        <p className="text-white-600">Set up your interview parameters to get started</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Setup Progress</span>
          <span className="text-sm font-medium text-purple-600">{Math.round(formProgress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-purple-500 to-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${formProgress}%` }}
          ></div>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <form onSubmit={handleInputData} className="space-y-6">
          {/* Company Name Field */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Building2 className="w-4 h-4 text-purple-600" />
              Company Name
            </label>
            <div className="relative">
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                onFocus={() => setFocusedField("company")}
                onBlur={() => setFocusedField("")}
                placeholder="Enter company name..."
                className={`w-full px-4 py-4 text-lg rounded-xl border-2 transition-all duration-300 text-black placeholder-gray-400 ${
                  focusedField === "company" 
                    ? "border-purple-500 shadow-lg shadow-purple-100" 
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:border-purple-500 focus:shadow-lg focus:shadow-purple-100`}
              />
              {companyName && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
              )}
            </div>
          </div>

          {/* Difficulty Level Field */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Target className="w-4 h-4 text-purple-600" />
              Difficulty Level
            </label>
            <div className="relative">
              <select
                value={difficultyLevel}
                onChange={(e) => setDifficultyLevel(e.target.value)}
                onFocus={() => setFocusedField("difficulty")}
                onBlur={() => setFocusedField("")}
                className={`w-full px-4 py-4 text-lg rounded-xl border-2 appearance-none transition-all duration-300 text-black ${
                  focusedField === "difficulty" 
                    ? "border-purple-500 shadow-lg shadow-purple-100" 
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:border-purple-500 focus:shadow-lg focus:shadow-purple-100`}
              >
                <option value="">Select difficulty level</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400 w-5 h-5" />
              {difficultyLevel && (
                <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
                  <span className="text-2xl">{getDifficultyIcon(difficultyLevel)}</span>
                </div>
              )}
            </div>
            {difficultyLevel && (
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(difficultyLevel)}`}>
                <span>{getDifficultyIcon(difficultyLevel)}</span>
                {difficultyLevel.charAt(0).toUpperCase() + difficultyLevel.slice(1)} Level
              </div>
            )}
          </div>

          {/* Duration Field */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Clock className="w-4 h-4 text-purple-600" />
              Interview Duration
            </label>
            <div className="relative">
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                onFocus={() => setFocusedField("duration")}
                onBlur={() => setFocusedField("")}
                placeholder="Enter duration in minutes..."
                min="1"
                className={`w-full px-4 py-4 text-lg rounded-xl border-2 transition-all duration-300 text-black placeholder-gray-400 ${
                  focusedField === "duration" 
                    ? "border-purple-500 shadow-lg shadow-purple-100" 
                    : "border-gray-200 hover:border-gray-300"
                } focus:outline-none focus:border-purple-500 focus:shadow-lg focus:shadow-purple-100`}
              />
              {duration && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
                  min
                </div>
              )}
            </div>
            {duration && (
              <p className="text-sm text-gray-600">
                Interview will be approximately {duration} minutes long
              </p>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4">
            <button 
              disabled={loading || formProgress < 100}
              className={`w-full group relative overflow-hidden px-6 py-4 rounded-xl text-white font-semibold text-lg transition-all duration-300 ${
                loading || formProgress < 100
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 hover:shadow-xl hover:shadow-purple-500/25 transform hover:-translate-y-0.5"
              }`}
            >
              <div className="relative z-10 flex items-center justify-center gap-3">
                {loading ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>Continue to Next Step</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </>
                )}
              </div>
              {!loading && formProgress >= 100 && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              )}
            </button>
          </div>

          {/* Form Completion Status */}
          {formProgress === 100 && !loading && (
            <div className="flex items-center justify-center gap-2 p-4 bg-green-50 border border-green-200 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <p className="text-green-700 font-medium">All fields completed! Ready to proceed.</p>
            </div>
          )}
        </form>
      </div>

      {/* Help Text */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          Need help? Contact our support team for assistance
        </p>
      </div>
    </div>
  );
}