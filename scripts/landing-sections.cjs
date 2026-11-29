// Whole source sections removed from the Prodaktika landing page, including their
// headings, content, category controls and the winners section's trailing CTA.
const removedSections = {
  1024: ['90:837', '90:844', '90:919', '90:1016', '90:1022', '90:1034', '90:1185', '90:1191', '90:1221'],
  390: ['90:1646', '90:1649', '90:1700', '90:1780', '90:1782', '90:1792', '90:1937', '90:1940', '90:1969'],
}

function removeLandingSections(tree, width) {
  const ids = new Set(removedSections[width])
  function compact(layer) {
    if (layer.n === 'div#blocks-render-engine') {
      const removed = layer.children.filter(child => ids.has(child.id))
      const intervals = removed.map(child => ({ end: child.s.top + child.s.height, height: child.s.height }))
      const height = removed.reduce((sum, child) => sum + child.s.height, 0)
      layer.children = layer.children.filter(child => !ids.has(child.id))
      for (const child of layer.children) {
        child.s.top -= intervals.filter(interval => interval.end <= child.s.top + 0.01)
          .reduce((sum, interval) => sum + interval.height, 0)
      }
      layer.s.height -= height
      return height
    }
    const height = layer.children.reduce((sum, child) => sum + compact(child), 0)
    layer.s.height -= height
    return height
  }
  return compact(tree)
}

module.exports = { removeLandingSections }
