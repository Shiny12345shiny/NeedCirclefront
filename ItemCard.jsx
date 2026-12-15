
function ItemCard({ item, index, categoryName, Icon, onViewDetails }) {
  const itemColors = [
    'item-purple',
    'item-pink',
    'item-orange',
    'item-blue'
  ]

  return (
    <div className="item-card">
      <div className={`item-image ${itemColors[index % itemColors.length]}`}>
        <span className="item-emoji">
          <Icon size={56} strokeWidth={1.5} />
        </span>

        <span className={`available ${item.is_available ? '' : 'unavailable'}`}>
          {item.is_available ? 'Available' : 'Unavailable'}
        </span>
      </div>

      <div className="item-info">
        <small className="item-category">{categoryName}</small>

        <h3>{item.name}</h3>

        <span className="item-condition">
          {item.condition}
        </span>

        <p>{item.description || 'No description available.'}</p>

        <div className="item-bottom">
          <span className="owner">
            Owner #{item.owner}
          </span>

          <button
            className="borrow-btn"
            onClick={() => onViewDetails(item)}
          >
            View Details ↗
          </button>
        </div>
      </div>
    </div>
  )
}

export default ItemCard
