function Pagination({ page, totalPages, totalItems, itemLabel, onChange }) {
  return (
    <nav aria-label="Stranicenje">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        Prethodna
      </button>

      <span>
        Stranica {page} od {totalPages} - ukupno {totalItems} {itemLabel}
      </span>

      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
        Sljedeća
      </button>
    </nav>
  )
}

export default Pagination