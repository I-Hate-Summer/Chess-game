// Wait for the DOM to be fully loaded before executing code
document.addEventListener('DOMContentLoaded', () => {
    let board = null;
    const game = new Chess();
    const moveHistory = document.getElementById('move-history');
    let userColor = 'w';

    // Function to make a random move for the computer
    const makeRandomMove = () => {
        if (game.game_over()) {
            showGameOverAlert();
            return;
        }
        const possibleMoves = game.moves();
        if (possibleMoves.length === 0) return;
        const randomIdx = Math.floor(Math.random() * possibleMoves.length);
        const move = game.move(possibleMoves[randomIdx]);
        board.position(game.fen());
        recordMove(move.san, false); // false: not user's move
        if (game.game_over()) showGameOverAlert();
    };

    // Function to record and display a move in the move history
    // Groups moves as pairs: 1. e4 e5 2. Nf3 Nc6
    let moves = [];
    const recordMove = (san, isUserMove) => {
        moves.push(san);
        let historyText = '';
        for (let i = 0; i < moves.length; i += 2) {
            historyText += `${(i / 2) + 1}. ${moves[i] || ''} ${moves[i + 1] || ''} `;
        }
        moveHistory.textContent = historyText.trim();
        moveHistory.scrollTop = moveHistory.scrollHeight;
    };

    // Function to show game over alerts
    const showGameOverAlert = () => {
        if (game.in_checkmate()) {
            alert("Checkmate!");
        } else if (game.in_draw()) {
            alert("Draw!");
        } else if (game.in_stalemate()) {
            alert("Stalemate!");
        }
    };

    // Allow the user to drag only their own pieces based on color
    const onDragStart = (source, piece) => {
        return !game.game_over() && piece.search(userColor) === 0;
    };

    // Handle a piece drop on the board
    const onDrop = (source, target) => {
        const move = game.move({
            from: source,
            to: target,
            promotion: 'q',
        });
        if (move === null) return 'snapback';
        recordMove(move.san, true); // true: user's move
        if (game.game_over()) {
            showGameOverAlert();
            return;
        }
        window.setTimeout(makeRandomMove, 250);
    };

    const onSnapEnd = () => {
        board.position(game.fen());
    };

    const boardConfig = {
        showNotation: true,
        draggable: true,
        position: 'start',
        onDragStart,
        onDrop,
        onSnapEnd,
        moveSpeed: 'fast',
        snapBackSpeed: 500,
        snapSpeed: 100,
    };

    board = Chessboard('board', boardConfig);

    // Play Again button
    document.querySelector('.play-again').addEventListener('click', () => {
        game.reset();
        board.start();
        moveHistory.textContent = '';
        moves = [];
        userColor = 'w';
    });

    // Set Position button
    document.querySelector('.set-pos').addEventListener('click', () => {
        const fen = prompt("Enter the FEN notation for the desired position!");
        if (fen !== null) {
            if (game.load(fen)) {
                board.position(fen);
                moveHistory.textContent = '';
                moves = [];
                userColor = 'w';
            } else {
                alert("Invalid FEN notation. Please try again.");
            }
        }
    });

   // Flip Board button
    document.querySelector('.flip-board').addEventListener('click', () => {
        board.flip();
        // Flipping the board does not change userColor or make a move
    });
});