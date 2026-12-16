interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

export default function TextField({ id, label, value, placeholder, onChange }: TextFieldProps) {
  return (
    <div className="group flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        placeholder={placeholder}
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="h-14 w-full rounded-md3-xs border border-outline bg-surface-container-lowest px-4 text-base leading-6 text-on-surface caret-primary transition-[border-color,outline-color,background-color] duration-150 placeholder:text-on-surface-variant/60 hover:border-on-surface focus:border-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary"
      />
    </div>
  );
}
