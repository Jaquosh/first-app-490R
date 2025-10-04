# Blokus Web Game

A fully functional web-based implementation of the popular board game **Blokus**. Play against AI opponents or with friends in local multiplayer mode.

![Blokus Game](https://via.placeholder.com/800x400/667eea/ffffff?text=Blokus+Web+Game)

## 🎮 Features

### Core Gameplay
- **Authentic Blokus Experience**: Complete implementation of all 21 polyomino pieces
- **Rule Enforcement**: Proper corner placement, edge contact validation, and scoring
- **Multiple Game Modes**: Single-player vs AI and local multiplayer (2-4 players)
- **Smart AI Opponents**: Three difficulty levels with strategic gameplay

### User Interface
- **Drag & Drop**: Intuitive piece placement with visual feedback
- **Piece Controls**: Rotate and flip pieces to fit them perfectly
- **Valid Placement Highlighting**: See exactly where you can place pieces
- **Real-time Scoring**: Live scoreboard and turn indicators
- **Responsive Design**: Works great on desktop and tablet

### Advanced Features
- **Undo Functionality**: Take back your last move
- **Game End Detection**: Automatic scoring and winner announcement
- **Visual Polish**: Smooth animations and modern design

## 🚀 Quick Start

### Play Online
Visit the live demo: [Your Vercel URL here]

### Run Locally
1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/blokus-web-game.git
   cd blokus-web-game
   ```

2. Open `index.html` in your web browser

That's it! No build process or dependencies required.

## 🎯 How to Play

### Game Rules
1. **First Move**: Place your first piece covering one of the four corner squares
2. **Subsequent Moves**: Each new piece must touch the corner of one of your existing pieces
3. **No Edge Contact**: Your pieces cannot touch each other along edges (only corners)
4. **Scoring**: Earn points equal to the number of squares in each piece you place

### Controls
- **Select Piece**: Click on a piece in your inventory
- **Place Piece**: Click on highlighted green squares or drag pieces to the board
- **Rotate**: Use the Rotate button or click the rotate control
- **Flip**: Use the Flip button to mirror pieces
- **Undo**: Take back your last move with the Undo button

### Winning
- The game ends when no player can make a valid move
- **Bonus Points**: +15 if you place all pieces, +5 additional if your last piece was the single square
- Player with the most points wins!

## 🛠️ Technical Details

### Architecture
- **Vanilla JavaScript**: No frameworks required, pure ES6+ code
- **Object-Oriented Design**: Clean separation between Game, AI, and UI logic
- **Modular Structure**: Easy to understand and extend

### File Structure
```
├── index.html          # Main game page
├── styles.css          # All styling and responsive design
├── pieces.js           # Polyomino pieces data and logic
├── game.js             # Core game mechanics and rules
├── ai.js               # AI opponent logic
├── app.js              # Main application and UI interactions
└── README.md           # This file
```

### Browser Support
- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## 🤖 AI Implementation

The AI opponents use sophisticated strategy including:
- **Piece Value Assessment**: Prioritizes larger pieces
- **Corner Access Evaluation**: Maximizes future placement options
- **Opponent Blocking**: Advanced AI levels block opponent moves
- **Position Scoring**: Considers board centrality and edge proximity

## 🎨 Customization

The game is designed to be easily customizable:
- **Colors**: Modify player colors in `styles.css`
- **AI Difficulty**: Adjust weights in `ai.js`
- **Board Size**: Configurable in `game.js` (currently 20x20)
- **Piece Sets**: Add custom pieces in `pieces.js`

## 🐛 Known Issues

- Mobile support is limited (designed for desktop/tablet)
- Online multiplayer not yet implemented
- No game replay functionality

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by the original Blokus board game by Bernard Tavitian
- Built as a learning project for web game development
- Special thanks to the open-source community for inspiration and resources

---

**Enjoy playing Blokus!** 🎲