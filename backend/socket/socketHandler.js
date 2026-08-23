module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join room designated for a specific Event Session
    socket.on('JOIN_SESSION', (eventId) => {
      socket.join(eventId);
      console.log(`Socket ${socket.id} joined event session: ${eventId}`);
    });

    // Broadcast commands from operator to presentation screens in the same event room
    socket.on('SHOW_PLAYER', (data) => {
      if (data && data.eventId) {
        io.to(data.eventId).emit('RECEIVE_SHOW_PLAYER', data.player);
      }
    });

    socket.on('PLAYER_SOLD', (data) => {
      if (data && data.eventId) {
        io.to(data.eventId).emit('RECEIVE_PLAYER_SOLD', {
          player: data.player,
          team: data.team,
          price: data.price,
        });
      }
    });

    socket.on('PLAYER_UNSOLD', (data) => {
      if (data && data.eventId) {
        io.to(data.eventId).emit('RECEIVE_PLAYER_UNSOLD', {
          player: data.player,
        });
      }
    });

    socket.on('HIDE_SCREEN', (data) => {
      if (data && data.eventId) {
        io.to(data.eventId).emit('RECEIVE_HIDE_SCREEN');
      }
    });

    socket.on('RESET_PRESENTATION', (data) => {
      if (data && data.eventId) {
        io.to(data.eventId).emit('RECEIVE_RESET_PRESENTATION');
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
