// Shared by the MDX build and the writing desk's lightweight preview.
module.exports = function groupFigures(nodes, isFigure, gallery) {
  const result = [];
  for (let start = 0; start < nodes.length;) {
    let end = start + 1;
    if (isFigure(nodes[start])) {
      while (end < nodes.length && isFigure(nodes[end])) end++;
    }
    result.push(end === start + 1 ? nodes[start] : gallery(nodes.slice(start, end)));
    start = end;
  }
  return result;
};
