const PIECES = {
    // 1-square piece (monomino)
    I1: {
        name: 'I1',
        squares: 1,
        shape: [[1]]
    },
    
    // 2-square piece (domino)
    I2: {
        name: 'I2',
        squares: 2,
        shape: [[1, 1]]
    },
    
    // 3-square pieces (triominoes)
    I3: {
        name: 'I3',
        squares: 3,
        shape: [[1, 1, 1]]
    },
    L3: {
        name: 'L3',
        squares: 3,
        shape: [
            [1, 0],
            [1, 1]
        ]
    },
    
    // 4-square pieces (tetrominoes)
    I4: {
        name: 'I4',
        squares: 4,
        shape: [[1, 1, 1, 1]]
    },
    O4: {
        name: 'O4',
        squares: 4,
        shape: [
            [1, 1],
            [1, 1]
        ]
    },
    T4: {
        name: 'T4',
        squares: 4,
        shape: [
            [1, 1, 1],
            [0, 1, 0]
        ]
    },
    L4: {
        name: 'L4',
        squares: 4,
        shape: [
            [1, 0, 0],
            [1, 1, 1]
        ]
    },
    Z4: {
        name: 'Z4',
        squares: 4,
        shape: [
            [1, 1, 0],
            [0, 1, 1]
        ]
    },
    
    // 5-square pieces (pentominoes)
    I5: {
        name: 'I5',
        squares: 5,
        shape: [[1, 1, 1, 1, 1]]
    },
    L5: {
        name: 'L5',
        squares: 5,
        shape: [
            [1, 0, 0, 0],
            [1, 1, 1, 1]
        ]
    },
    Y5: {
        name: 'Y5',
        squares: 5,
        shape: [
            [0, 1, 0, 0],
            [1, 1, 1, 1]
        ]
    },
    N5: {
        name: 'N5',
        squares: 5,
        shape: [
            [1, 1, 0, 0],
            [0, 1, 1, 1]
        ]
    },
    P5: {
        name: 'P5',
        squares: 5,
        shape: [
            [1, 1],
            [1, 1],
            [1, 0]
        ]
    },
    U5: {
        name: 'U5',
        squares: 5,
        shape: [
            [1, 0, 1],
            [1, 1, 1]
        ]
    },
    T5: {
        name: 'T5',
        squares: 5,
        shape: [
            [1, 1, 1],
            [0, 1, 0],
            [0, 1, 0]
        ]
    },
    V5: {
        name: 'V5',
        squares: 5,
        shape: [
            [1, 0, 0],
            [1, 0, 0],
            [1, 1, 1]
        ]
    },
    W5: {
        name: 'W5',
        squares: 5,
        shape: [
            [1, 0, 0],
            [1, 1, 0],
            [0, 1, 1]
        ]
    },
    F5: {
        name: 'F5',
        squares: 5,
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 1, 0]
        ]
    },
    X5: {
        name: 'X5',
        squares: 5,
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 1, 0]
        ]
    },
    Z5: {
        name: 'Z5',
        squares: 5,
        shape: [
            [1, 1, 0],
            [0, 1, 0],
            [0, 1, 1]
        ]
    }
};

class Piece {
    constructor(name, playerId) {
        this.name = name;
        this.playerId = playerId;
        this.shape = JSON.parse(JSON.stringify(PIECES[name].shape));
        this.squares = PIECES[name].squares;
        this.placed = false;
        this.id = `${name}_${playerId}_${Date.now()}`;
    }
    
    rotate() {
        const rows = this.shape.length;
        const cols = this.shape[0].length;
        const rotated = [];
        
        for (let i = 0; i < cols; i++) {
            rotated[i] = [];
            for (let j = 0; j < rows; j++) {
                rotated[i][j] = this.shape[rows - 1 - j][i];
            }
        }
        
        this.shape = rotated;
    }
    
    flip() {
        this.shape = this.shape.map(row => row.slice().reverse());
    }
    
    getCorners() {
        const corners = [];
        const rows = this.shape.length;
        const cols = this.shape[0].length;
        
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (this.shape[r][c] === 1) {
                    const neighbors = [
                        [r - 1, c - 1], [r - 1, c + 1],
                        [r + 1, c - 1], [r + 1, c + 1]
                    ];
                    
                    neighbors.forEach(([nr, nc]) => {
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                            if (this.shape[nr][nc] === 0) {
                                corners.push([nr, nc]);
                            }
                        } else {
                            corners.push([nr, nc]);
                        }
                    });
                }
            }
        }
        
        return [...new Set(corners.map(c => c.join(',')))]
            .map(c => c.split(',').map(Number))
            .filter(([r, c]) => {
                return r >= 0 && r < rows && c >= 0 && c < cols ? 
                    this.shape[r][c] === 0 : true;
            });
    }
    
    getAbsoluteCorners(boardRow, boardCol) {
        return this.getCorners().map(([r, c]) => [boardRow + r, boardCol + c]);
    }
    
    getAbsoluteSquares(boardRow, boardCol) {
        const squares = [];
        for (let r = 0; r < this.shape.length; r++) {
            for (let c = 0; c < this.shape[0].length; c++) {
                if (this.shape[r][c] === 1) {
                    squares.push([boardRow + r, boardCol + c]);
                }
            }
        }
        return squares;
    }
    
    clone() {
        const cloned = new Piece(this.name, this.playerId);
        cloned.shape = JSON.parse(JSON.stringify(this.shape));
        cloned.placed = this.placed;
        return cloned;
    }
}

function createPlayerPieces(playerId) {
    return Object.keys(PIECES).map(pieceName => new Piece(pieceName, playerId));
}

function renderPiece(piece) {
    const pieceElement = document.createElement('div');
    pieceElement.className = `piece player-${piece.playerId} ${piece.placed ? 'used' : ''}`;
    pieceElement.id = piece.id;
    pieceElement.draggable = !piece.placed;
    
    const rows = piece.shape.length;
    const cols = piece.shape[0].length;
    
    pieceElement.style.gridTemplateColumns = `repeat(${cols}, 12px)`;
    pieceElement.style.gridTemplateRows = `repeat(${rows}, 12px)`;
    
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const cell = document.createElement('div');
            cell.className = `piece-cell ${piece.shape[r][c] ? 'filled' : 'empty'}`;
            pieceElement.appendChild(cell);
        }
    }
    
    return pieceElement;
}