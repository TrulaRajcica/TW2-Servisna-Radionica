function DeviceTable({ devices, columns, sortField, sortDirection, onSort }) {
  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.field}
              aria-sort={
                sortField === column.field
                  ? sortDirection === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
              }
            >
              <button type="button" onClick={() => onSort(column.field)}>
                {column.label}
                {sortField === column.field && (sortDirection === 'asc' ? ' ▲' : ' ▼')}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {devices.map((device) => (
          <tr key={device.id}>
            {columns.map((column) => (
              <td key={column.field} data-label={column.label}>
                {column.render(device)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default DeviceTable