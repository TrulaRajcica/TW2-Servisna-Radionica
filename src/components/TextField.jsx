function TextField({ id, label, value, onChange, type = 'text', placeholder, error }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
      />
      {error && <span role="alert">{error}</span>}
    </div>
  )
}

export default TextField