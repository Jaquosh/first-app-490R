class BlokusApp {
    constructor() {
        this.game = new BlokusGame();
        this.ai = new BlokusAI(this.game, 'medium');
        this.draggedPiece = null;
        this.dragPreview = null;
        this.isDragging = false;
        
        this.initializeEventListeners();
        this.showGameModeSelection();
    }
    
    initializeEventListeners() {
        document.getElementById('single-player').addEventListener('click', () => {
            this.startGame('single');
        });
        
        document.getElementById('local-multiplayer').addEventListener('click', () => {
            this.startGame('local');
        });
        
        document.getElementById('new-game').addEventListener('click', () => {
            this.showGameModeSelection();
        });
        
        document.getElementById('rotate-piece').addEventListener('click', () => {
            this.rotatePiece();
        });
        
        document.getElementById('flip-piece').addEventListener('click', () => {
            this.flipPiece();
        });
        
        document.getElementById('undo-move').addEventListener('click', () => {
            this.undoMove();
        });
        
        document.getElementById('play-again').addEventListener('click', () => {
            this.showGameModeSelection();
        });
        
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        document.addEventListener('drop', (e) => {
            e.preventDefault();
            this.handleDrop(e);
        });
        
        document.addEventListener('dragend', () => {
            this.endDrag();
        });
    }
    
    showGameModeSelection() {
        document.getElementById('game-mode-selection').classList.remove('hidden');
        document.getElementById('game-over-modal').classList.add('hidden');
    }
    
    startGame(mode) {
        document.getElementById('game-mode-selection').classList.add('hidden');
        this.game.initializeGame(mode);
        this.setupPieceInteractions();
    }
    
    setupPieceInteractions() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.piece')) {
                this.selectPiece(e.target.closest('.piece'));
            } else if (e.target.closest('.board-cell')) {
                this.handleBoardClick(e.target.closest('.board-cell'));
            }
        });
        
        document.addEventListener('dragstart', (e) => {
            if (e.target.closest('.piece')) {
                this.startDrag(e);
            }
        });
    }
    
    selectPiece(pieceElement) {
        if (this.game.gameEnded || this.game.getCurrentPlayer().isAI) return;
        
        const pieceId = pieceElement.id;
        const currentPlayer = this.game.getCurrentPlayer();
        const piece = currentPlayer.pieces.find(p => p.id === pieceId);
        
        if (!piece || piece.placed) return;
        
        document.querySelectorAll('.piece').forEach(p => p.classList.remove('selected'));
        pieceElement.classList.add('selected');
        
        this.game.selectedPiece = piece;
        this.game.showValidPlacements(piece);
    }
    
    handleBoardClick(cellElement) {
        if (!this.game.selectedPiece || this.game.gameEnded) return;
        
        const row = parseInt(cellElement.dataset.row);
        const col = parseInt(cellElement.dataset.col);
        
        if (this.game.canPlacePiece(this.game.selectedPiece, row, col)) {
            this.game.placePiece(this.game.selectedPiece, row, col);
            this.game.selectedPiece = null;
        }
    }
    
    startDrag(e) {
        if (this.game.gameEnded || this.game.getCurrentPlayer().isAI) {
            e.preventDefault();
            return;
        }
        
        const pieceElement = e.target.closest('.piece');
        const pieceId = pieceElement.id;
        const currentPlayer = this.game.getCurrentPlayer();
        const piece = currentPlayer.pieces.find(p => p.id === pieceId);
        
        if (!piece || piece.placed) {
            e.preventDefault();
            return;
        }
        
        this.draggedPiece = piece;
        this.isDragging = true;
        
        this.selectPiece(pieceElement);
        
        pieceElement.classList.add('dragging');
        
        this.createDragPreview(pieceElement, e);
        
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', pieceId);
        
        setTimeout(() => {
            pieceElement.style.opacity = '0.3';
        }, 0);
    }
    
    createDragPreview(pieceElement, e) {
        this.dragPreview = pieceElement.cloneNode(true);
        this.dragPreview.className += ' drag-preview';
        this.dragPreview.style.position = 'fixed';
        this.dragPreview.style.pointerEvents = 'none';
        this.dragPreview.style.zIndex = '1000';
        this.dragPreview.style.transform = 'scale(1.2)';
        
        document.body.appendChild(this.dragPreview);
        
        this.updateDragPreview(e);
        
        document.addEventListener('dragover', this.updateDragPreview.bind(this));
    }
    
    updateDragPreview(e) {
        if (this.dragPreview) {
            this.dragPreview.style.left = (e.clientX - 40) + 'px';
            this.dragPreview.style.top = (e.clientY - 40) + 'px';
        }
    }
    
    handleDrop(e) {
        if (!this.isDragging || !this.draggedPiece) return;
        
        const boardRect = document.getElementById('game-board').getBoundingClientRect();
        
        if (e.clientX >= boardRect.left && e.clientX <= boardRect.right &&
            e.clientY >= boardRect.top && e.clientY <= boardRect.bottom) {
            
            const cellSize = 26;
            const col = Math.floor((e.clientX - boardRect.left) / cellSize);
            const row = Math.floor((e.clientY - boardRect.top) / cellSize);
            
            if (row >= 0 && row < 20 && col >= 0 && col < 20) {
                if (this.game.canPlacePiece(this.draggedPiece, row, col)) {
                    this.game.placePiece(this.draggedPiece, row, col);
                }
            }
        }
        
        this.endDrag();
    }
    
    endDrag() {
        if (this.dragPreview) {
            document.body.removeChild(this.dragPreview);
            this.dragPreview = null;
        }
        
        document.querySelectorAll('.piece').forEach(p => {
            p.classList.remove('dragging');
            p.style.opacity = '';
        });
        
        this.draggedPiece = null;
        this.isDragging = false;
        
        document.removeEventListener('dragover', this.updateDragPreview);
    }
    
    rotatePiece() {
        if (!this.game.selectedPiece || this.game.selectedPiece.placed || this.game.gameEnded) return;
        
        this.game.selectedPiece.rotate();
        this.game.renderPlayerPieces();
        this.game.showValidPlacements(this.game.selectedPiece);
        
        const pieceElement = document.getElementById(this.game.selectedPiece.id);
        if (pieceElement) {
            pieceElement.classList.add('selected');
        }
    }
    
    flipPiece() {
        if (!this.game.selectedPiece || this.game.selectedPiece.placed || this.game.gameEnded) return;
        
        this.game.selectedPiece.flip();
        this.game.renderPlayerPieces();
        this.game.showValidPlacements(this.game.selectedPiece);
        
        const pieceElement = document.getElementById(this.game.selectedPiece.id);
        if (pieceElement) {
            pieceElement.classList.add('selected');
        }
    }
    
    undoMove() {
        if (this.game.moveHistory.length === 0 || this.game.gameEnded) return;
        
        this.game.undoLastMove();
        this.game.selectedPiece = null;
        this.game.clearValidPlacements();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.blokusApp = new BlokusApp();
});