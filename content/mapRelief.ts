// Written by _ref/carte/scripts/relief_lieux.py: the fine relief around the places, in cells of MAP_GRID.
// `row` and `column` are the first cell; the square runs from the centre of that cell over `rows` and `columns` cells.
export interface ReliefSquare {
  id: string;
  places: string[];
  row: number;
  column: number;
  rows: number;
  columns: number;
}
export const RELIEF_POINTS = 513;
export const reliefSquares: ReliefSquare[] = [{"id": "plage", "places": ["plage", "bourg"], "row": 208, "column": 250, "rows": 40, "columns": 38}, {"id": "gosier", "places": ["gosier"], "row": 224, "column": 188, "rows": 40, "columns": 40}, {"id": "aeroport", "places": ["aeroport"], "row": 180, "column": 166, "rows": 40, "columns": 40}, {"id": "pointe_chateaux", "places": ["pointe_chateaux"], "row": 194, "column": 374, "rows": 40, "columns": 40}, {"id": "grande_vigie", "places": ["grande_vigie"], "row": 30, "column": 204, "rows": 40, "columns": 40}, {"id": "malendure", "places": ["malendure"], "row": 240, "column": 18, "rows": 40, "columns": 40}, {"id": "ecrevisses", "places": ["ecrevisses"], "row": 236, "column": 74, "rows": 40, "columns": 40}, {"id": "soufriere", "places": ["soufriere", "bains_jaunes"], "row": 326, "column": 84, "rows": 34, "columns": 36}];
