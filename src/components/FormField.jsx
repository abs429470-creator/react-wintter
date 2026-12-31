// שדה טופס עם תווית. משמש הן לדף הסטודנטים והן לדף הקורסים.
export default function FormField({
  label,
  type = 'text',
  value,
  onChange,
  name,
  required = false,
  placeholder = '',
  disabled = false,
}) {
  // id ייחודי מתוך השם — כדי שללחיצה על התווית תיתן פוקוס לשדה.
  const inputId = `field-${name}`;

  return (
    <div className="form-field">
      <label htmlFor={inputId} className={disabled ? 'field-disabled' : ''}>
        {label}
        {required && <span className="required-mark"> *</span>}
      </label>
      <input
        id={inputId}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        disabled={disabled}
      />
    </div>
  );
}
