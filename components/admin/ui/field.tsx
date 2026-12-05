"use client";

import { cn } from "@/lib/utils";
import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

import { helpClass, inputClass, labelClass, textareaClass } from "./styles";

type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

type FieldProps = {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  children: (props: ControlProps) => ReactNode;
};

/** .f — label (.lb), control, help (.help) and validation message. */
export function Field({
  label,
  help,
  error,
  required,
  className = "",
  children,
}: FieldProps) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? (
          <span className="text-[#B42318]" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      {error ? (
        <p id={errorId} className="m-0 text-[12px] leading-[1.45] text-[#B42318]">
          {error}
        </p>
      ) : null}
      {help ? (
        <p id={helpId} className={helpClass}>
          {help}
        </p>
      ) : null}
    </div>
  );
}

type Common = Omit<FieldProps, "children">;

export function TextField({
  label,
  help,
  error,
  required,
  className,
  inputClassName = "",
  ...input
}: Common &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
    inputClassName?: string;
  }) {
  return (
    <Field
      label={label}
      help={help}
      error={error}
      required={required}
      className={className}
    >
      {(props) => (
        <input
          type="text"
          {...input}
          {...props}
          required={required}
          className={cn(inputClass, inputClassName)}
        />
      )}
    </Field>
  );
}

export function TextAreaField({
  label,
  help,
  error,
  required,
  className,
  textareaClassName = "",
  ...textarea
}: Common &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> & {
    textareaClassName?: string;
  }) {
  return (
    <Field
      label={label}
      help={help}
      error={error}
      required={required}
      className={className}
    >
      {(props) => (
        <textarea
          {...textarea}
          {...props}
          required={required}
          className={cn(textareaClass, textareaClassName)}
        />
      )}
    </Field>
  );
}

export function SelectField({
  label,
  help,
  error,
  required,
  className,
  options,
  ...select
}: Common &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> & {
    options: { value: string; label: string }[];
  }) {
  return (
    <Field
      label={label}
      help={help}
      error={error}
      required={required}
      className={className}
    >
      {(props) => (
        <select {...select} {...props} className={cn(inputClass, "cursor-pointer")}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
