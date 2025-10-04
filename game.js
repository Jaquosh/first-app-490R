class BlokusGame {
    constructor() {
        this.board = this.createEmptyBoard();
        this.players = [];
        this.currentPlayerIndex = 0;
        this.gameMode = 'single';
        this.gameStarted = false;
        this.gameEnded = false;
        this.selectedPiece = null;
        this.validPlacements = [];
        this.moveHistory = [];
        this.cornerSquares = [
            [0, 0], [0, 19], [19, 0], [19, 19]
        ];
    }
    
    createEmptyBoard() {
        return Array(20).fill().map(() => Array(20).fill(0));
    }
    
    initializeGame(mode, playerCount = 4) {
        this.gameMode = mode;
        this.players = [];
        this.currentPlayerIndex = 0;
        this.gameStarted = true;
        this.gameEnded = false;
        this.board = this.createEmptyBoard();
        this.moveHistory = [];
        
        for (let i = 1; i <= playerCount; i++) {
            this.players.push({
                id: i,
                pieces: createPlayerPieces(i),
                score: 0,
                canPlay: true,
                isAI: mode === 'single' && i > 1
            });
        }
        
        this.renderBoard();
        this.updateUI();
    }
    
    renderBoard() {
        const boardElement = document.getElementById('game-board');
        boardElement.innerHTML = '';
        
        for (let r = 0; r < 20; r++) {
            for (let c = 0; c < 20; c++) {
                const cell = document.createElement('div');
                cell.className = 'board-cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                
                if (this.isCornerSquare(r, c)) {
                    cell.classList.add('corner');
                }
                
                if (this.board[r][c] !== 0) {
                    cell.classList.add(`occupied-${this.board[r][c]}`);
                }
                
                boardElement.appendChild(cell);
            }
        }
    }
    
    isCornerSquare(row, col) {
        return this.cornerSquares.some(([r, c]) => r === row && c === col);
    }
    
    getCurrentPlayer() {
        return this.players[this.currentPlayerIndex];
    }
    
    canPlacePiece(piece, boardRow, boardCol) {
        if (this.gameEnded || !piece || piece.placed) {
            return false;
        }
        
        const squares = piece.getAbsoluteSquares(boardRow, boardCol);
        const player = this.getCurrentPlayer();
        
        if (!squares.every(([r, c]) => 
            r >= 0 && r < 20 && c >= 0 && c < 20 && this.board[r][c] === 0)) {
            return false;
        }
        
        const playerSquares = this.getPlayerSquares(player.id);
        
        if (playerSquares.length === 0) {
            return squares.some(([r, c]) => this.isCornerSquare(r, c));
        }
        
        const hasEdgeContact = squares.some(([r, c]) => {
            const adjacents = [[r-1, c], [r+1, c], [r, c-1], [r, c+1]];
            return adjacents.some(([ar, ac]) => 
                playerSquares.some(([pr, pc]) => pr === ar && pc === ac));
        });
        
        if (hasEdgeContact) {
            return false;
        }
        
        const corners = piece.getAbsoluteCorners(boardRow, boardCol);
        const hasCornerContact = corners.some(([r, c]) => 
            r >= 0 && r < 20 && c >= 0 && c < 20 &&
            playerSquares.some(([pr, pc]) => pr === r && pc === c));
        
        return hasCornerContact;
    }
    
    getPlayerSquares(playerId) {
        const squares = [];
        for (let r = 0; r < 20; r++) {
            for (let c = 0; c < 20; c++) {
                if (this.board[r][c] === playerId) {
                    squares.push([r, c]);
                }
            }
        }
        return squares;
    }
    
    placePiece(piece, boardRow, boardCol) {
        if (!this.canPlacePiece(piece, boardRow, boardCol)) {
            return false;
        }
        
        const squares = piece.getAbsoluteSquares(boardRow, boardCol);
        
        this.moveHistory.push({
            player: this.currentPlayerIndex,
            piece: piece.clone(),
            position: [boardRow, boardCol],
            squares: [...squares]
        });
        
        squares.forEach(([r, c]) => {
            this.board[r][c] = piece.playerId;
        });
        
        piece.placed = true;
        this.updatePlayerScore(piece.playerId);
        this.clearValidPlacements();
        
        this.renderBoard();
        this.renderPlayerPieces();
        
        if (this.checkGameEnd()) {
            this.endGame();
        } else {
            this.nextTurn();
        }
        
        return true;
    }
    
    updatePlayerScore(playerId) {
        const player = this.players.find(p => p.id === playerId);
        if (player) {
            player.score = player.pieces
                .filter(p => p.placed)
                .reduce((sum, p) => sum + p.squares, 0);
            
            const unplacedPieces = player.pieces.filter(p => !p.placed);
            if (unplacedPieces.length === 0) {
                player.score += 15;
                if (player.pieces.find(p => p.name === 'I1' && p.placed)) {
                    player.score += 5;
                }
            }
        }
    }
    
    getValidPlacements(piece) {
        const validPlacements = [];
        
        if (!piece || piece.placed) {
            return validPlacements;
        }
        
        for (let r = 0; r < 20; r++) {
            for (let c = 0; c < 20; c++) {
                if (this.canPlacePiece(piece, r, c)) {
                    const squares = piece.getAbsoluteSquares(r, c);
                    validPlacements.push({
                        row: r,
                        col: c,
                        squares: squares
                    });
                }
            }
        }
        
        return validPlacements;
    }
    
    showValidPlacements(piece) {
        this.clearValidPlacements();
        this.validPlacements = this.getValidPlacements(piece);
        
        this.validPlacements.forEach(placement => {
            placement.squares.forEach(([r, c]) => {
                const cell = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);
                if (cell) {
                    cell.classList.add('valid-placement');
                }
            });
        });
    }
    
    clearValidPlacements() {
        document.querySelectorAll('.valid-placement').forEach(cell => {
            cell.classList.remove('valid-placement');
        });
        this.validPlacements = [];
    }
    
    nextTurn() {
        let attempts = 0;
        do {
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
            attempts++;
        } while (!this.canPlayerPlay(this.getCurrentPlayer()) && attempts < this.players.length);
        
        this.selectedPiece = null;
        this.updateUI();
        
        if (this.getCurrentPlayer().isAI) {
            setTimeout(() => this.makeAIMove(), 1000);
        }
    }
    
    canPlayerPlay(player) {
        if (!player.canPlay) return false;
        
        return player.pieces.some(piece => {
            if (piece.placed) return false;
            
            for (let rotation = 0; rotation < 4; rotation++) {
                if (this.getValidPlacements(piece).length > 0) {
                    return true;
                }
                piece.rotate();
            }
            
            piece.flip();
            for (let rotation = 0; rotation < 4; rotation++) {
                if (this.getValidPlacements(piece).length > 0) {
                    piece.flip();
                    return true;
                }
                piece.rotate();
            }
            piece.flip();
            
            return false;
        });
    }
    
    checkGameEnd() {
        const playersWhoCanPlay = this.players.filter(p => this.canPlayerPlay(p));
        return playersWhoCanPlay.length === 0;
    }
    
    endGame() {
        this.gameEnded = true;
        this.players.forEach(player => this.updatePlayerScore(player.id));
        
        const finalScores = this.players
            .sort((a, b) => b.score - a.score)
            .map(p => ({ id: p.id, score: p.score, isAI: p.isAI }));
        
        this.showGameOverModal(finalScores);
    }
    
    showGameOverModal(finalScores) {
        const modal = document.getElementById('game-over-modal');
        const scoresElement = document.getElementById('final-scores');
        
        scoresElement.innerHTML = finalScores.map((player, index) => 
            `<div class="score-item">
                <span class="player-color player-${player.id}-color"></span>
                <span>${index + 1}. Player ${player.id}${player.isAI ? ' (AI)' : ''}: ${player.score} points</span>
            </div>`
        ).join('');
        
        modal.classList.remove('hidden');
    }
    
    undoLastMove() {
        if (this.moveHistory.length === 0) return false;
        
        const lastMove = this.moveHistory.pop();
        const player = this.players[lastMove.player];
        const piece = player.pieces.find(p => p.name === lastMove.piece.name);
        
        if (piece) {
            piece.placed = false;
            piece.shape = lastMove.piece.shape;
        }
        
        lastMove.squares.forEach(([r, c]) => {
            this.board[r][c] = 0;
        });
        
        this.updatePlayerScore(lastMove.player + 1);
        this.currentPlayerIndex = lastMove.player;
        
        this.renderBoard();
        this.renderPlayerPieces();
        this.updateUI();
        
        return true;
    }
    
    updateUI() {
        const currentPlayer = this.getCurrentPlayer();
        if (currentPlayer) {
            const indicator = document.getElementById('player-indicator');
            indicator.textContent = `Player ${currentPlayer.id}${currentPlayer.isAI ? ' (AI)' : ''}`;
            indicator.className = `player-${currentPlayer.id}`;
        }
        
        this.players.forEach(player => {
            const scoreElement = document.getElementById(`score-${player.id}`);
            if (scoreElement) {
                scoreElement.textContent = player.score;
            }
        });
        
        this.renderPlayerPieces();
    }
    
    renderPlayerPieces() {
        const container = document.getElementById('pieces-container');
        container.innerHTML = '';
        
        const currentPlayer = this.getCurrentPlayer();
        if (!currentPlayer) return;
        
        currentPlayer.pieces.forEach(piece => {
            const pieceElement = renderPiece(piece);
            container.appendChild(pieceElement);
        });
    }
    
    makeAIMove() {
        if (!this.getCurrentPlayer().isAI) return;
        
        const aiPlayer = this.getCurrentPlayer();
        const availablePieces = aiPlayer.pieces.filter(p => !p.placed);
        
        let bestMove = null;
        let bestScore = -1;
        
        for (const piece of availablePieces) {
            for (let rotation = 0; rotation < 4; rotation++) {
                const placements = this.getValidPlacements(piece);
                
                for (const placement of placements) {
                    const score = this.evaluateMove(piece, placement.row, placement.col);
                    if (score > bestScore) {
                        bestScore = score;
                        bestMove = {
                            piece: piece.clone(),
                            row: placement.row,
                            col: placement.col
                        };
                    }
                }
                
                piece.rotate();
            }
            
            piece.flip();
            for (let rotation = 0; rotation < 4; rotation++) {
                const placements = this.getValidPlacements(piece);
                
                for (const placement of placements) {
                    const score = this.evaluateMove(piece, placement.row, placement.col);
                    if (score > bestScore) {
                        bestScore = score;
                        bestMove = {
                            piece: piece.clone(),
                            row: placement.row,
                            col: placement.col
                        };
                    }
                }
                
                piece.rotate();
            }
            piece.flip();
        }
        
        if (bestMove) {
            const originalPiece = aiPlayer.pieces.find(p => p.name === bestMove.piece.name);
            originalPiece.shape = bestMove.piece.shape;
            this.placePiece(originalPiece, bestMove.row, bestMove.col);
        } else {
            aiPlayer.canPlay = false;
            this.nextTurn();
        }
    }
    
    evaluateMove(piece, row, col) {
        const squares = piece.getAbsoluteSquares(row, col);
        let score = piece.squares;
        
        const corners = piece.getAbsoluteCorners(row, col);
        score += corners.filter(([r, c]) => 
            r >= 0 && r < 20 && c >= 0 && c < 20 && this.board[r][c] === 0
        ).length * 2;
        
        const centerDistance = squares.reduce((sum, [r, c]) => {
            return sum + Math.abs(r - 9.5) + Math.abs(c - 9.5);
        }, 0) / squares.length;
        score -= centerDistance * 0.1;
        
        return score + Math.random() * 0.5;
    }
}