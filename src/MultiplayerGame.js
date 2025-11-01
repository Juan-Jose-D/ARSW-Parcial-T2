import { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

function Square({ value, onSquareClick, disabled }) {
  return (
    <button className="square" onClick={onSquareClick} disabled={disabled}>
      {value}
    </button>
  );
}

function Board({ squares, onPlay, isMyTurn, mySymbol }) {
  function handleClick(i) {
    if (!isMyTurn || squares[i]) {
      return;
    }
    onPlay(i);
  }

  return (
    <>
      <div className="board-row">
        <Square 
          value={squares[0]} 
          onSquareClick={() => handleClick(0)} 
          disabled={!isMyTurn}
        />
        <Square 
          value={squares[1]} 
          onSquareClick={() => handleClick(1)} 
          disabled={!isMyTurn}
        />
        <Square 
          value={squares[2]} 
          onSquareClick={() => handleClick(2)} 
          disabled={!isMyTurn}
        />
      </div>
      <div className="board-row">
        <Square 
          value={squares[3]} 
          onSquareClick={() => handleClick(3)} 
          disabled={!isMyTurn}
        />
        <Square 
          value={squares[4]} 
          onSquareClick={() => handleClick(4)} 
          disabled={!isMyTurn}
        />
        <Square 
          value={squares[5]} 
          onSquareClick={() => handleClick(5)} 
          disabled={!isMyTurn}
        />
      </div>
      <div className="board-row">
        <Square 
          value={squares[6]} 
          onSquareClick={() => handleClick(6)} 
          disabled={!isMyTurn}
        />
        <Square 
          value={squares[7]} 
          onSquareClick={() => handleClick(7)} 
          disabled={!isMyTurn}
        />
        <Square 
          value={squares[8]} 
          onSquareClick={() => handleClick(8)} 
          disabled={!isMyTurn}
        />
      </div>
    </>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const line of lines) {
    const [a, b, c] = line;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }

  if (squares.every(cell => cell !== null)) {
    return 'DRAW';
  }
  return null;
}

// Multijugador
export default function MultiplayerGame() {

  const [stompClient, setStompClient] = useState(null);
  const [connected, setConnected] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [mySymbol, setMySymbol] = useState(null);
  const [opponentConnected, setOpponentConnected] = useState(false);

  const playerIdRef = useRef(null);

  const [board, setBoard] = useState(new Array(9).fill(null));
  const boardRef = useRef(new Array(9).fill(null)); 
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [winner, setWinner] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  
  const [playerName, setPlayerName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);

  useEffect(() => {
    // NOs conectamos al web socket del back
    const client = Stomp.over(() => new SockJS('http://localhost:8080/ws/tictactoe'));
    
    client.connect({}, (frame) => {
      console.log('Connected to WebSocket:', frame);
      setConnected(true);
      setStompClient(client);

      client.subscribe('/user/queue/reply', (message) => {
        const data = JSON.parse(message.body);
        console.log('Personal reply received:', data);
        handlePersonalMessage(data, client);
      });
      
      console.log('Subscribed to /user/queue/reply');
    }, (error) => {
      console.error('WebSocket connection error:', error);
      setConnected(false);
    });
    
    return () => {
      if (client?.connected) {
        client.disconnect();
      }
    };
  }, []);


  const subscribeToRoom = (roomId, client) => {
    const stompConnection = client || stompClient;
    if (stompConnection?.connected) {
      console.log('Subscribing to room:', roomId);
      stompConnection.subscribe(`/topic/room/${roomId}`, (message) => {
        const data = JSON.parse(message.body);
        console.log('Room message received:', data);
        handleRoomMessage(data);
      });
      console.log('Subscribed to /topic/room/' + roomId);
    } else {
      console.error('Cannot subscribe to room: not connected');
    }
  };

  const handlePersonalMessage = (data, client) => {
    console.log('Handling personal message:', data);
    
    switch(data.action) {
      case 'roomCreated':

        setRoomId(data.roomId);
        setPlayerId(data.playerId);
        playerIdRef.current = data.playerId; 
        setMySymbol(data.symbol);
        setIsMyTurn(true); 

        subscribeToRoom(data.roomId, client);
        
        console.log('Room created! Code:', data.roomId, 'PlayerId:', data.playerId);
        break;
        
      case 'error':
        console.error('Server error:', data.message);
        alert('Error: ' + data.message);
        break;
        
      default:
        console.log('Unknown personal message action:', data.action);
    }
  };


  const handleRoomMessage = (data) => {
    console.log('Handling room message:', data);
    console.log('Current playerIdRef:', playerIdRef.current);
    
    switch(data.action) {
      case 'playerJoined':

        if (!playerIdRef.current) {

          console.log('I joined as guest:', data.playerId);
          setPlayerId(data.playerId);
          playerIdRef.current = data.playerId;
          setMySymbol(data.symbol); 
          setIsMyTurn(false); 
          setOpponentConnected(true);
          setGameStarted(true);
        } else if (data.playerId !== playerIdRef.current) {

          console.log('Opponent joined:', data.playerId, '(I am:', playerIdRef.current + ')');
          setOpponentConnected(true);
          setGameStarted(true);
        } else {
          console.log('Ignoring echo of my own join');
        }
        break;
        
      case 'makeMove':

        if (data.playerId !== playerId) {

          console.log('Opponent move received:', data.position, data.symbol);
          console.log('Current board from ref:', boardRef.current);
          
          const newBoard = [...boardRef.current];
          newBoard[data.position] = data.symbol;
          
          console.log('New board after opponent move:', newBoard);
          
          setBoard(newBoard);
          boardRef.current = newBoard; 
          setIsMyTurn(true);

          const gameWinner = calculateWinner(newBoard);
          if (gameWinner) {
            setWinner(gameWinner);
          }
        } else {
          console.log('Ignoring echo of my own move');
        }
        break;
        
      case 'error':
        console.error('Room error:', data.message);
        alert('Error: ' + data.message);
        break;
        
      default:
        console.log('Unknown room message action:', data.action);
    }
  };

  const handleCreateRoom = () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }
    
    if (stompClient?.connected) {
      console.log('Sending createRoom request for:', playerName);
      stompClient.send("/app/createRoom", {}, JSON.stringify({
        playerName: playerName
      }));
      console.log('CreateRoom request sent, waiting for response...');
    } else {
      alert('Not connected to server. Please wait...');
    }
  };


  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }
    
    if (!roomCodeInput.trim()) {
      alert('Please enter room code');
      return;
    }
    
    if (stompClient?.connected) {

      setRoomId(roomCodeInput);

      subscribeToRoom(roomCodeInput);
  
      stompClient.send("/app/joinRoom", {}, JSON.stringify({
        roomId: roomCodeInput,
        playerName: playerName
      }));
      
      console.log('Joining room:', roomCodeInput);
    } else {
      alert('Not connected to server. Please wait...');
    }
  };

  const handlePlay = (position) => {
    if (!isMyTurn || board[position] || winner || !opponentConnected) {
      return;
    }
    
    console.log('Making move at position:', position);
    console.log('Current board:', boardRef.current);
    

    const newBoard = [...boardRef.current];
    newBoard[position] = mySymbol;
    
    console.log('New board after my move:', newBoard);
    
    setBoard(newBoard);
    boardRef.current = newBoard; 
    setIsMyTurn(false);

    const gameWinner = calculateWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
    }
    
    if (stompClient?.connected) {
      stompClient.send("/app/makeMove", {}, JSON.stringify({
        action: "makeMove",
        roomId: roomId,
        playerId: playerId,
        position: position,
        symbol: mySymbol,
        winner: gameWinner
      }));
    }
  };

  const handleResetGame = () => {
    const emptyBoard = new Array(9).fill(null);
    setBoard(emptyBoard);
    boardRef.current = emptyBoard;
    setWinner(null);
    setIsMyTurn(mySymbol === 'X');
  };

  if (!connected) {
    return (
      <div className="game">
        <div className="game-board">
          <div className="status">Connecting to server...</div>
        </div>
      </div>
    );
  }

  if (!roomId) {
    return (
      <div className="game">
        <div className="game-board">
          <h2>Multijugador Tic-Tac-Toe</h2>
          <div className="lobby">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="name-input"
            />
            
            <div className="lobby-buttons">
              <button 
                onClick={handleCreateRoom}
                className="create-room-btn"
              >
                Create New Room
              </button>
              
              <button 
                onClick={() => setShowJoinInput(!showJoinInput)}
                className="join-room-btn"
              >
                {showJoinInput ? 'Cancel' : 'Join Room'}
              </button>
            </div>
            
            {showJoinInput && (
              <div className="join-room-section">
                <input
                  type="text"
                  placeholder="Enter room code"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value)}
                  className="room-code-input"
                />
                <button 
                  onClick={handleJoinRoom}
                  className="join-btn"
                >
                  Join
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  let status;
  if (winner) {
    if (winner === 'DRAW') {
      status = "Empate!!!";
    } else if (winner === mySymbol) {
      status = 'Ganaste!!!';
    } else {
      status = 'Perdiste!!!';
    }
  } else if (!opponentConnected) {
    status = 'Esperando al oponente...';
  } else if (isMyTurn) {
    status = 'Tu turno!';
  } else {
    status = 'Turno del oponente';
  }

  return (
    <div className="game">
      <div className="game-board">
        <h2>Multijugador Tic-Tac-Toe</h2>
        
        <div className="game-info-top">
          <div className="room-info">
            <strong>Room Code:</strong> <span className="room-code">{roomId}</span>
          </div>
          <div className="player-info">
            <strong>You are:</strong> <span className="player-symbol">{mySymbol}</span>
          </div>
          <div className="opponent-status">
            <strong>Opponent:</strong> {opponentConnected ? 'Conectado' : 'Esperando...'}
          </div>
        </div>
        
        <div className="status">{status}</div>
        
        <Board 
          squares={board} 
          onPlay={handlePlay}
          isMyTurn={isMyTurn && !winner && opponentConnected}
          mySymbol={mySymbol}
        />
        
        {winner && (
          <button onClick={handleResetGame} className="reset-btn">
            Play Again
          </button>
        )}
      </div>
    </div>
  );
}
