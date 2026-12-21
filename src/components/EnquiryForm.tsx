"use client";

import {
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type Ref,
} from "react";
import { submitEnquiry } from "@/lib/enquiry";
import {
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  type EnquiryFieldErrors,
  type EnquiryFieldName,
  type EnquiryFormValues,
} from "@/lib/types";
import {
  FIELD_LIMITS,
  FIELD_ORDER,
  validateEnquiryForm,
  validateField,
} from "@/lib/validation";

export interface EnquiryFormHandle {
  selectService: (service: string) => void;
}

interface EnquiryFormProps {
  variant: "inline" | "modal";
  formHandleRef?: Ref<EnquiryFormHandle>;
  onCancel?: () => void;
}

const INITIAL_VALUES: EnquiryFormValues = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  website: "",
  service: "",
  budget: "",
  timeline: "",
  notes: "",
};

export default function EnquiryForm({
  variant,
  formHandleRef,
  onCancel,
}: EnquiryFormProps) {
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<EnquiryFormValues>(INITIAL_VALUES);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<EnquiryFieldErrors>({});
  const [status, setStatus] = useState<{ text: string; isError: boolean } | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  useImperativeHandle(formHandleRef, () => ({
    selectService(service: string) {
      setValues((prev) => ({ ...prev, service }));
      setStatus(null);
      setErrors((prev) => {
        if (!prev.service) return prev;
        const next = { ...prev };
        delete next.service;
        return next;
      });
    },
  }));

  const handleFieldChange = (name: EnquiryFieldName, nextValue: string) => {
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    setStatus(null);
    if (errors[name]) {
      const nextError = validateField(name, nextValue);
      setErrors((prev) => {
        const updated = { ...prev };
        if (nextError) {
          updated[name] = nextError;
        } else {
          delete updated[name];
        }
        return updated;
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmittingRef.current) return;

    // Silent honeypot check for spam bots.
    if (honeypot.trim().length > 0) return;

    const validation = validateEnquiryForm(values);
    setValues(validation.trimmed);
    setErrors(validation.errors);

    if (!validation.valid) {
      setStatus({
        text: "Check the highlighted fields and try again.",
        isError: true,
      });
      if (validation.firstInvalidField && formRef.current) {
        const target = formRef.current.elements.namedItem(
          validation.firstInvalidField
        );
        if (target instanceof HTMLElement) {
          target.focus();
        }
      }
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setStatus(null);
    let focusField: EnquiryFieldName | undefined;
    try {
      const result = await submitEnquiry(validation.trimmed);

      if (result.ok) {
        setValues(INITIAL_VALUES);
        setErrors({});
        setStatus({
          text: result.message,
          isError: false,
        });
        return;
      }

      if (result.fieldErrors) {
        setErrors(result.fieldErrors);
        focusField = FIELD_ORDER.find((fieldName) =>
          Boolean(result.fieldErrors?.[fieldName])
        );
      }

      setStatus({
        text: result.message,
        isError: true,
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }

    if (focusField) {
      const targetFieldName = focusField;
      window.requestAnimationFrame(() => {
        const target = formRef.current?.elements.namedItem(targetFieldName);
        if (target instanceof HTMLElement) {
          target.focus();
        }
      });
    }
  };

  const isModal = variant === "modal";
  const formClass = isModal
    ? "grid grid-cols-1 sm:grid-cols-2 gap-4"
    : "grid grid-cols-1 md:grid-cols-2 gap-5";
  const fullSpanClass = isModal ? "sm:col-span-2" : "md:col-span-2";
  const labelWrapClass = isModal ? "flex flex-col gap-1.5" : "flex flex-col gap-2";
  const labelTextClass = isModal
    ? "font-label text-label-md font-bold"
    : "font-label text-label-lg font-bold";
  const controlClass = isModal
    ? "w-full min-h-[44px] px-3.5 py-2.5 rounded bg-surface border border-outline font-medium"
    : "w-full min-h-[48px] px-4 py-3 rounded bg-surface border border-outline font-medium";
  const textareaClass = isModal
    ? "w-full px-3.5 py-2.5 rounded bg-surface border border-outline font-medium"
    : "w-full px-4 py-3 rounded bg-surface border border-outline font-medium";

  const errorId = (name: EnquiryFieldName) => `${formId}-error-${name}`;

  return (
    <form
      ref={formRef}
      id={isModal ? "modal-enquiry-form" : undefined}
      data-enquiry-form
      className={formClass}
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      noValidate
    >
      <div hidden>
        <label>
          Leave this field blank{" "}
          <input
            name="contact_check"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      <label className={labelWrapClass}>
        <span className={labelTextClass}>Full name *</span>
        <input
          name="fullName"
          autoComplete="name"
          maxLength={FIELD_LIMITS.fullName}
          type="text"
          required
          disabled={isSubmitting}
          placeholder="Your full name"
          className={controlClass}
          value={values.fullName}
          onChange={(e) => handleFieldChange("fullName", e.target.value)}
          aria-invalid={errors.fullName ? "true" : undefined}
          aria-describedby={errors.fullName ? errorId("fullName") : undefined}
        />
        {errors.fullName ? (
          <span className="field-error" id={errorId("fullName")}>
            {errors.fullName}
          </span>
        ) : null}
      </label>

      <label className={labelWrapClass}>
        <span className={labelTextClass}>Work email *</span>
        <input
          name="email"
          autoComplete="email"
          maxLength={FIELD_LIMITS.email}
          type="email"
          required
          disabled={isSubmitting}
          placeholder="you@company.com"
          className={controlClass}
          value={values.email}
          onChange={(e) => handleFieldChange("email", e.target.value)}
          aria-invalid={errors.email ? "true" : undefined}
          aria-describedby={errors.email ? errorId("email") : undefined}
        />
        {errors.email ? (
          <span className="field-error" id={errorId("email")}>
            {errors.email}
          </span>
        ) : null}
      </label>

      <label className={labelWrapClass}>
        <span className={labelTextClass}>Phone number</span>
        <input
          name="phone"
          autoComplete="tel"
          maxLength={FIELD_LIMITS.phone}
          type="tel"
          disabled={isSubmitting}
          placeholder="Include country code"
          className={controlClass}
          value={values.phone}
          onChange={(e) => handleFieldChange("phone", e.target.value)}
          aria-invalid={errors.phone ? "true" : undefined}
          aria-describedby={errors.phone ? errorId("phone") : undefined}
        />
        {errors.phone ? (
          <span className="field-error" id={errorId("phone")}>
            {errors.phone}
          </span>
        ) : null}
      </label>

      <label className={labelWrapClass}>
        <span className={labelTextClass}>Company / Brand name</span>
        <input
          name="company"
          autoComplete="organization"
          maxLength={FIELD_LIMITS.company}
          type="text"
          disabled={isSubmitting}
          placeholder="Your company name"
          className={controlClass}
          value={values.company}
          onChange={(e) => handleFieldChange("company", e.target.value)}
          aria-invalid={errors.company ? "true" : undefined}
          aria-describedby={errors.company ? errorId("company") : undefined}
        />
        {errors.company ? (
          <span className="field-error" id={errorId("company")}>
            {errors.company}
          </span>
        ) : null}
      </label>

      <label className={`${fullSpanClass} ${labelWrapClass}`}>
        <span className={labelTextClass}>Website URL</span>
        <input
          name="website"
          autoComplete="url"
          maxLength={FIELD_LIMITS.website}
          type="url"
          disabled={isSubmitting}
          placeholder="https://yourcompany.com"
          className={controlClass}
          value={values.website}
          onChange={(e) => handleFieldChange("website", e.target.value)}
          aria-invalid={errors.website ? "true" : undefined}
          aria-describedby={errors.website ? errorId("website") : undefined}
        />
        {errors.website ? (
          <span className="field-error" id={errorId("website")}>
            {errors.website}
          </span>
        ) : null}
      </label>

      <label className={labelWrapClass}>
        <span className={labelTextClass}>Service of interest *</span>
        <select
          id={isModal ? "modal-service-select" : undefined}
          name="service"
          required
          disabled={isSubmitting}
          className={controlClass}
          value={values.service}
          onChange={(e) => handleFieldChange("service", e.target.value)}
          aria-invalid={errors.service ? "true" : undefined}
          aria-describedby={errors.service ? errorId("service") : undefined}
        >
          <option value="">Select a service</option>
          {SERVICE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.service ? (
          <span className="field-error" id={errorId("service")}>
            {errors.service}
          </span>
        ) : null}
      </label>

      <label className={labelWrapClass}>
        <span className={labelTextClass}>Monthly campaign budget</span>
        <input
          name="budget"
          maxLength={FIELD_LIMITS.budget}
          type="text"
          disabled={isSubmitting}
          placeholder="Range and currency"
          className={controlClass}
          value={values.budget}
          onChange={(e) => handleFieldChange("budget", e.target.value)}
          aria-invalid={errors.budget ? "true" : undefined}
          aria-describedby={errors.budget ? errorId("budget") : undefined}
        />
        {errors.budget ? (
          <span className="field-error" id={errorId("budget")}>
            {errors.budget}
          </span>
        ) : null}
      </label>

      <label className={`${fullSpanClass} ${labelWrapClass}`}>
        <span className={labelTextClass}>Target timeline</span>
        <select
          name="timeline"
          disabled={isSubmitting}
          className={controlClass}
          value={values.timeline}
          onChange={(e) => handleFieldChange("timeline", e.target.value)}
          aria-invalid={errors.timeline ? "true" : undefined}
          aria-describedby={errors.timeline ? errorId("timeline") : undefined}
        >
          <option value="">When are you looking to start?</option>
          {TIMELINE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.timeline ? (
          <span className="field-error" id={errorId("timeline")}>
            {errors.timeline}
          </span>
        ) : null}
      </label>

      <label className={`${fullSpanClass} ${labelWrapClass}`}>
        <span className={labelTextClass}>Project goals &amp; campaign notes *</span>
        <textarea
          name="notes"
          maxLength={FIELD_LIMITS.notes}
          rows={3}
          required
          disabled={isSubmitting}
          placeholder="Tell us about your offer, target audience, or what you want your next campaign to achieve."
          className={textareaClass}
          value={values.notes}
          onChange={(e) => handleFieldChange("notes", e.target.value)}
          aria-invalid={errors.notes ? "true" : undefined}
          aria-describedby={errors.notes ? errorId("notes") : undefined}
        />
        {errors.notes ? (
          <span className="field-error" id={errorId("notes")}>
            {errors.notes}
          </span>
        ) : null}
      </label>

      <p
        data-form-status
        hidden={!status}
        className={`${fullSpanClass} font-body text-body-sm font-bold rounded-md px-4 py-3${
          status?.isError ? " has-error" : ""
        }`}
        role="status"
        aria-live="polite"
      >
        {status?.text ?? ""}
      </p>

      {isModal ? (
        <div className="sm:col-span-2 flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            data-close-dialog
            onClick={onCancel}
            className="secondary-btn inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-md border border-outline font-label text-label-lg font-bold text-on-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="primary-cta inline-flex items-center justify-center w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg font-bold"
          >
            {isSubmitting ? "Sending request..." : "Request a strategy call"}
          </button>
        </div>
      ) : (
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="primary-cta inline-flex items-center justify-center w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg font-bold"
          >
            {isSubmitting ? "Sending request..." : "Request a strategy call"}
          </button>
        </div>
      )}
    </form>
  );
}
