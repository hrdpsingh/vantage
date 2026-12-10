/** Props for the {@link TextField} component. */
export interface TextFieldProps {
  /** Unique HTML id linking the label and input element. */
  id: string;
  /** Form field name attribute. */
  name: string;
  /** Visible label text rendered above the input. */
  label: string;
  /** Controlled input value. */
  value: string;
  /** Placeholder text shown when the input is empty. */
  placeholder: string;
  /** Callback invoked with the updated input value on change. */
  onChange: (value: string) => void;
}

/**
 * Material Design 3 styled labeled text input field.
 *
 * @param props - Configuration and controlled state for the text field.
 * @returns Labeled input element wrapped in a vertical layout container.
 */
export default function TextField({
  id,
  name,
  label,
  value,
  placeholder,
  onChange,
}: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-on-surface-variant"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="text"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        placeholder={placeholder}
        className="rounded-xl border border-outline bg-surface px-4 py-3 text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
      />
    </div>
  );
}
