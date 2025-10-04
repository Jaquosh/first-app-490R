class BlokusAI {
    constructor(game, difficulty = 'medium') {
        this.game = game;
        this.difficulty = difficulty;
        this.weights = this.getDifficultyWeights(difficulty);
    }
    
    getDifficultyWeights(difficulty) {
        switch (difficulty) {
            case 'easy':
                return {
                    pieceSize: 0.5,
                    cornerAccess: 0.3,
                    blocking: 0.1,
                    centrality: 0.1,
                    randomness: 0.3
                };
            case 'medium':
                return {
                    pieceSize: 0.6,
                    cornerAccess: 0.5,
                    blocking: 0.3,
                    centrality: 0.2,
                    randomness: 0.2
                };
            case 'hard':
                return {
                    pieceSize: 0.7,
                    cornerAccess: 0.7,
                    blocking: 0.6,
                    centrality: 0.3,
                    randomness: 0.1
                };
            default:
                return this.getDifficultyWeights('medium');
        }
    }
    
    findBestMove(player) {
        const availablePieces = player.pieces.filter(p => !p.placed);
        let bestMove = null;
        let bestScore = -Infinity;
        
        for (const piece of availablePieces) {
            const orientations = this.getAllOrientations(piece);
            
            for (const orientedPiece of orientations) {
                const placements = this.game.getValidPlacements(orientedPiece);
                
                for (const placement of placements) {
                    const score = this.evaluateMove(orientedPiece, placement.row, placement.col, player);
                    
                    if (score > bestScore) {
                        bestScore = score;
                        bestMove = {
                            piece: orientedPiece.clone(),
                            row: placement.row,
                            col: placement.col,
                            score: score
                        };
                    }
                }
            }
        }
        
        return bestMove;
    }
    
    getAllOrientations(piece) {
        const orientations = [];
        const originalShape = JSON.parse(JSON.stringify(piece.shape));
        
        for (let rotation = 0; rotation < 4; rotation++) {
            orientations.push(piece.clone());
            piece.rotate();
        }
        
        piece.flip();
        for (let rotation = 0; rotation < 4; rotation++) {
            orientations.push(piece.clone());
            piece.rotate();
        }
        
        piece.shape = originalShape;
        
        return this.removeDuplicateOrientations(orientations);
    }
    
    removeDuplicateOrientations(orientations) {
        const unique = [];
        const seen = new Set();
        
        for (const orientation of orientations) {
            const key = JSON.stringify(orientation.shape);
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(orientation);
            }
        }
        
        return unique;
    }
    
    evaluateMove(piece, row, col, player) {
        let score = 0;
        
        score += this.evaluatePieceSize(piece);
        score += this.evaluateCornerAccess(piece, row, col, player);
        score += this.evaluateBlocking(piece, row, col);
        score += this.evaluateCentrality(piece, row, col);
        score += this.addRandomness();
        
        return score;
    }
    
    evaluatePieceSize(piece) {
        return piece.squares * this.weights.pieceSize;
    }
    
    evaluateCornerAccess(piece, row, col, player) {
        const corners = piece.getAbsoluteCorners(row, col);
        const validCorners = corners.filter(([r, c]) => 
            r >= 0 && r < 20 && c >= 0 && c < 20 && this.game.board[r][c] === 0
        );
        
        let cornerScore = validCorners.length;
        
        if (this.difficulty === 'hard') {
            cornerScore += validCorners.filter(([r, c]) => {
                return this.isNearBoardEdge(r, c) || this.isNearOpponent(r, c, player.id);
            }).length * 0.5;
        }
        
        return cornerScore * this.weights.cornerAccess;
    }
    
    evaluateBlocking(piece, row, col) {
        if (this.difficulty === 'easy') return 0;
        
        const squares = piece.getAbsoluteSquares(row, col);
        let blockingScore = 0;
        
        for (const [r, c] of squares) {
            const adjacentSquares = [[r-1,c], [r+1,c], [r,c-1], [r,c+1]];
            
            for (const [ar, ac] of adjacentSquares) {
                if (ar >= 0 && ar < 20 && ac >= 0 && ac < 20 && this.game.board[ar][ac] === 0) {
                    const cornerSquares = [[ar-1,ac-1], [ar-1,ac+1], [ar+1,ac-1], [ar+1,ac+1]];
                    
                    const hasOpponentCorner = cornerSquares.some(([cr, cc]) => {
                        if (cr >= 0 && cr < 20 && cc >= 0 && cc < 20) {
                            const cellValue = this.game.board[cr][cc];
                            return cellValue !== 0 && cellValue !== piece.playerId;
                        }
                        return false;
                    });
                    
                    if (hasOpponentCorner) {
                        blockingScore += 1;
                    }
                }
            }
        }
        
        return blockingScore * this.weights.blocking;
    }
    
    evaluateCentrality(piece, row, col) {
        const squares = piece.getAbsoluteSquares(row, col);
        const centerDistance = squares.reduce((sum, [r, c]) => {
            return sum + Math.abs(r - 9.5) + Math.abs(c - 9.5);
        }, 0) / squares.length;
        
        const centralityScore = (20 - centerDistance) / 20;
        return centralityScore * this.weights.centrality;
    }
    
    addRandomness() {
        return (Math.random() - 0.5) * this.weights.randomness;
    }
    
    isNearBoardEdge(row, col) {
        return row <= 2 || row >= 17 || col <= 2 || col >= 17;
    }
    
    isNearOpponent(row, col, playerId) {
        const radius = 3;
        for (let r = Math.max(0, row - radius); r <= Math.min(19, row + radius); r++) {
            for (let c = Math.max(0, col - radius); c <= Math.min(19, col + radius); c++) {
                const cellValue = this.game.board[r][c];
                if (cellValue !== 0 && cellValue !== playerId) {
                    return true;
                }
            }
        }
        return false;
    }
    
    makeMove(player) {
        const move = this.findBestMove(player);
        
        if (move) {
            const originalPiece = player.pieces.find(p => p.name === move.piece.name);
            if (originalPiece) {
                originalPiece.shape = move.piece.shape;
                return this.game.placePiece(originalPiece, move.row, move.col);
            }
        }
        
        player.canPlay = false;
        return false;
    }
}