import { type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from "react";
import { inputCls, inputErrCls } from "@/lib/styles";
import { cn } from "@/lib/utils";

type FieldWrapperProps = {
  label?: string;
  error?: string;
  htmlFor?: string;
};

function FieldWrapper({ label, error, htmlFor, children }: FieldWrapperProps & { children: React.ReactNode }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
          {label}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & FieldWrapperProps;

/** Standard text input matching lib/styles.ts's inputCls/inputErrCls conventions. */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, error, htmlFor, className, ...props }, ref) => (
    <FieldWrapper label={label} error={error} htmlFor={htmlFor}>
      <input
        ref={ref}
        id={htmlFor}
        aria-invalid={!!error}
        className={cn(error ? inputErrCls : inputCls, className)}
        {...props}
      />
    </FieldWrapper>
  ),
);
FormField.displayName = "FormField";

type FormTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldWrapperProps;

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ label, error, htmlFor, className, ...props }, ref) => (
    <FieldWrapper label={label} error={error} htmlFor={htmlFor}>
      <textarea
        ref={ref}
        id={htmlFor}
        aria-invalid={!!error}
        className={cn(error ? inputErrCls : inputCls, className)}
        {...props}
      />
    </FieldWrapper>
  ),
);
FormTextarea.displayName = "FormTextarea";

type FormSelectProps = SelectHTMLAttributes<HTMLSelectElement> & FieldWrapperProps;

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ label, error, htmlFor, className, children, ...props }, ref) => (
    <FieldWrapper label={label} error={error} htmlFor={htmlFor}>
      <select
        ref={ref}
        id={htmlFor}
        aria-invalid={!!error}
        className={cn(error ? inputErrCls : inputCls, className)}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  ),
);
FormSelect.displayName = "FormSelect";
