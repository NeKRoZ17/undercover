class UndercoverGame {
    constructor() {
        this.players = [];
        this.currentRound = 1;
        this.gameState = 'setup'; // setup, playing, voting, results
        this.selectedWordPair = null;
        this.currentVoter = 0;
        this.currentVoterId = null; // ID del giocatore che sta votando
        this.votes = {};
        this.eliminatedPlayers = [];
        this.gameStartMessageShown = false; // Per evitare che riappare il messaggio
        
        this.initializeEventListeners();
        this.updatePlayerNames(); // Inizializza i campi dei nomi all'avvio
    }

    initializeEventListeners() {
        // Setup screen
        document.getElementById('start-game').addEventListener('click', () => this.startGame());
        document.getElementById('player-count').addEventListener('change', () => this.updatePlayerNames());
        
        // Game controls
        document.getElementById('manual-eliminate').addEventListener('click', () => this.showManualEliminateModal());
        document.getElementById('next-round').addEventListener('click', () => this.nextRound());
        document.getElementById('end-game').addEventListener('click', () => this.endGame());
        document.getElementById('show-roles').addEventListener('click', () => this.showRoles());
        
        // Modal controls
        // Rimuoviamo l'event listener globale per il pulsante close-word-modal
        // Gestiremo questo pulsante in modo specifico per ogni contesto
        document.getElementById('confirm-eliminate').addEventListener('click', () => this.confirmManualElimination());
        document.getElementById('continue-game').addEventListener('click', () => this.continueGame());
        
        // New game
        document.getElementById('new-game').addEventListener('click', () => this.resetGame());
        
        // Close modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });
        
        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    startGame() {
        const playerCount = parseInt(document.getElementById('player-count').value);
        const category = document.getElementById('word-category').value;
        
        if (playerCount < 4) {
            alert('Servono almeno 4 giocatori per giocare!');
            return;
        }
        
        // Reset del flag per il nuovo gioco
        this.gameStartMessageShown = false;
        
        this.initializePlayers(playerCount);
        this.selectWordPair(category);
        this.assignRoles();
        this.showGameScreen();
        // Rimosso showWordsToPlayers() - i giocatori vedranno i ruoli con doppio click
    }

    initializePlayers(count) {
        this.players = [];
        
        for (let i = 1; i <= count; i++) {
            const nameInput = document.getElementById(`player-name-${i}`);
            let playerName = nameInput ? nameInput.value.trim() : `Giocatore ${i}`;
            if (!playerName) playerName = `Giocatore ${i}`;
            
            this.players.push({
                id: i,
                name: playerName,
                role: null,
                word: null,
                eliminated: false,
                eliminatedRound: null
            });
        }
    }

    updatePlayerNames() {
        const playerCount = parseInt(document.getElementById('player-count').value);
        const container = document.getElementById('player-names-list');
        
        // Salva i valori attuali prima di rigenerare
        const currentValues = {};
        for (let i = 1; i <= 20; i++) {
            const input = document.getElementById(`player-name-${i}`);
            if (input) {
                currentValues[i] = input.value;
            }
        }
        
        container.innerHTML = '';
        
        for (let i = 1; i <= playerCount; i++) {
            const nameDiv = document.createElement('div');
            nameDiv.className = 'player-name-input';
            
            // Usa il valore salvato se esiste, altrimenti usa il default
            const savedValue = currentValues[i] || `Giocatore ${i}`;
            
            nameDiv.innerHTML = `
                <label for="player-name-${i}">🎮 Giocatore ${i}</label>
                <input type="text" id="player-name-${i}" placeholder="Nome giocatore ${i}" value="${savedValue}">
            `;
            container.appendChild(nameDiv);
        }
    }

    selectWordPair(category) {
        let wordPairs;
        
        if (category === 'random') {
            // Seleziona una categoria casuale tra le due disponibili
            const categories = ['normal', 'frociplus'];
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            wordPairs = this.getWordPairs(randomCategory);
        } else if (category === 'mixed') {
            // Per la categoria mista, combina parole da 'normal' e 'frociplus'
            const normalPairs = this.getWordPairs('normal');
            const frociPlusPairs = this.getWordPairs('frociplus');
            wordPairs = [...normalPairs, ...frociPlusPairs];
        } else {
            // Usa la categoria specificata
            wordPairs = this.getWordPairs(category);
        }
        
        this.selectedWordPair = wordPairs[Math.floor(Math.random() * wordPairs.length)];
    }

    getWordPairs(category) {
        const allPairs = {
            normal: [
                { civilian: 'Pizza', undercover: 'Hamburger', mrWhite: 'Cibo' },
                { civilian: 'Gatto', undercover: 'Cane', mrWhite: 'Animale domestico' },
                { civilian: 'Notte', undercover: 'Giorno', mrWhite: 'Momento della giornata' },
                { civilian: 'Bicicletta', undercover: 'Auto', mrWhite: 'Mezzo di trasporto' },
                { civilian: 'Latte', undercover: 'Succo', mrWhite: 'Bevanda' },
                { civilian: 'Spiaggia', undercover: 'Piscina', mrWhite: 'Luogo per nuotare' },
                { civilian: 'Computer', undercover: 'Telefono', mrWhite: 'Dispositivo elettronico' },
                { civilian: 'Mela', undercover: 'Banana', mrWhite: 'Frutta' },
                { civilian: 'Libro', undercover: 'Quaderno', mrWhite: 'Oggetto cartaceo' },
                { civilian: 'Pollo', undercover: 'Pesce', mrWhite: 'Cibo proteico' },
                { civilian: 'Rosa', undercover: 'Fiore', mrWhite: 'Pianta ornamentale' },
                { civilian: 'Tazza', undercover: 'Bicchiere', mrWhite: 'Contenitore per bevande' },
                { civilian: 'Penna', undercover: 'Matita', mrWhite: 'Strumento per scrivere' },
                { civilian: 'Pantaloni', undercover: 'Gonna', mrWhite: 'Indumento' },
                { civilian: 'Letto', undercover: 'Divano', mrWhite: 'Mobile per riposare' },
                { civilian: 'Latte', undercover: 'Caffè', mrWhite: 'Bevanda' },
                { civilian: 'Pizza', undercover: 'Pasta', mrWhite: 'Cibo italiano' },
                { civilian: 'Cinema', undercover: 'Teatro', mrWhite: 'Luogo di spettacolo' },
                { civilian: 'Tavolo', undercover: 'Sedia', mrWhite: 'Mobile' },
                { civilian: 'Giardino', undercover: 'Bosco', mrWhite: 'Area verde' },
                { civilian: 'Libro', undercover: 'Film', mrWhite: 'Opera narrativa' },
                { civilian: 'Bar', undercover: 'Ristorante', mrWhite: 'Locale pubblico' },
                { civilian: 'Ghiaccio', undercover: 'Fuoco', mrWhite: 'Elemento naturale' },
                { civilian: 'Lupo', undercover: 'Leone', mrWhite: 'Animale selvatico' },
                { civilian: 'Maglione', undercover: 'Giacca', mrWhite: 'Indumento per coprirsi' },
                { civilian: 'Orologio', undercover: 'Calendario', mrWhite: 'Misuratore di tempo' },
                { civilian: 'Scuola', undercover: 'Ufficio', mrWhite: 'Luogo di lavoro' },
                { civilian: 'Spiaggia', undercover: 'Deserto', mrWhite: 'Ambiente sabbioso' },
                { civilian: 'Montagna', undercover: 'Collina', mrWhite: 'Rilievo naturale' },
                { civilian: 'Vino', undercover: 'Birra', mrWhite: 'Bevanda alcolica' },
                { civilian: 'Internet', undercover: 'Televisione', mrWhite: 'Mezzo di comunicazione' },
                { civilian: 'Cuoco', undercover: 'Cameriere', mrWhite: 'Lavoratore nella ristorazione' },
                { civilian: 'Forno', undercover: 'Frigo', mrWhite: 'Elettrodomestico da cucina' },
                { civilian: 'Chiave', undercover: 'Porta', mrWhite: 'Elemento di sicurezza' },
                { civilian: 'Notte', undercover: 'Sogno', mrWhite: 'Esperienza notturna' },
                { civilian: 'Cuore', undercover: 'Cervello', mrWhite: 'Organo vitale' },
                { civilian: 'Pianeta', undercover: 'Stella', mrWhite: 'Corpo celeste' },
                { civilian: 'Scimmia', undercover: 'Giraffa', mrWhite: 'Animale dello zoo' },
                { civilian: 'Bicicletta', undercover: 'Monopattino', mrWhite: 'Mezzo di trasporto leggero' },
                { civilian: 'Carta', undercover: 'Plastica', mrWhite: 'Materiale riciclabile' },
                { civilian: 'Re', undercover: 'Regina', mrWhite: 'Figura regale' },
                { civilian: 'Lago', undercover: 'Fiume', mrWhite: 'Corpo idrico' },
                { civilian: 'Treno', undercover: 'Autobus', mrWhite: 'Mezzo di trasporto pubblico' },
                { civilian: 'Nuvola', undercover: 'Arcobaleno', mrWhite: 'Fenomeno atmosferico' },
                { civilian: 'Letto', undercover: 'Cuscino', mrWhite: 'Oggetto per dormire' },
                { civilian: 'Penna', undercover: 'Pennello', mrWhite: 'Strumento per colorare' },
                { civilian: 'Chitarra', undercover: 'Pianoforte', mrWhite: 'Strumento musicale' },
                { civilian: 'Netflix', undercover: 'YouTube', mrWhite: 'Piattaforma di streaming' },
                { civilian: 'Instagram', undercover: 'TikTok', mrWhite: 'Social media' },
                { civilian: 'Ronaldo', undercover: 'Messi', mrWhite: 'Calciatore famoso' },
                { civilian: 'Telefono', undercover: 'Computer', mrWhite: 'Dispositivo elettronico' },
                { civilian: 'Auto', undercover: 'Moto', mrWhite: 'Veicolo' },
                { civilian: 'Libro', undercover: 'Rivista', mrWhite: 'Lettura' },
                { civilian: 'Orologio', undercover: 'Sveglia', mrWhite: 'Misura tempo' },
                { civilian: 'Ombrello', undercover: 'Cappello', mrWhite: 'Protezione' },
                { civilian: 'Lampada', undercover: 'Candela', mrWhite: 'Illuminazione' },
                { civilian: 'Portafoglio', undercover: 'Borsa', mrWhite: 'Accessorio' },
                { civilian: 'Parigi', undercover: 'Londra', mrWhite: 'Capitale europea' },
                { civilian: 'Scuola', undercover: 'Università', mrWhite: 'Luogo studio' },
                { civilian: 'Ospedale', undercover: 'Farmacia', mrWhite: 'Luogo salute' },
                { civilian: 'Chiesa', undercover: 'Moschea', mrWhite: 'Luogo di culto' },
                { civilian: 'Museo', undercover: 'Galleria', mrWhite: 'Luogo arte' },
                { civilian: 'Stadio', undercover: 'Palestra', mrWhite: 'Luogo sport' },
                { civilian: 'Dottore', undercover: 'Infermiere', mrWhite: 'Professione sanitaria' },
                { civilian: 'Avvocato', undercover: 'Giudice', mrWhite: 'Professione legale' },
                { civilian: 'Insegnante', undercover: 'Professore', mrWhite: 'Educatore' },
                { civilian: 'Meccanico', undercover: 'Elettricista', mrWhite: 'Tecnico' },
                { civilian: 'Giornalista', undercover: 'Fotografo', mrWhite: 'Media' },
                { civilian: 'Architetto', undercover: 'Ingegnere', mrWhite: 'Progettista' }
            ],
            frociplus: [
                { civilian: 'Dalis', undercover: 'glass', mrWhite: 'Persona o oggetto' },
                { civilian: 'Costantino elefante', undercover: 'Davide zenunaj', mrWhite: 'Nome di persona' },
                { civilian: 'casa nonno di angelo', undercover: 'garage', mrWhite: 'Luogo' },
                { civilian: 'Max Gazzè', undercover: 'Caparezza', mrWhite: 'Cantante italiano' },
                { civilian: 'san michele', undercover: 'san Giuseppe', mrWhite: 'Santo' },
                { civilian: 'diciotto punto sette', undercover: 'costantino elefante', mrWhite: 'Espressione numerica o nome' },
                { civilian: 'poker', undercover: 'gioco d\'azzardo', mrWhite: 'Gioco con le carte' },
                { civilian: 'aldo moro', undercover: 'rapimento', mrWhite: 'Evento storico italiano' },
                { civilian: 'semini', undercover: 'sborra', mrWhite: 'Fluido corporeo' },
                { civilian: 'giuda', undercover: 'traditore', mrWhite: 'Persona che tradisce' },
                { civilian: 'michele gravina', undercover: 'buco', mrWhite: 'Nome o apertura' },
                { civilian: 'sparapatate', undercover: 'arma', mrWhite: 'Oggetto che spara' },
                { civilian: 'DAVIDE', undercover: 'SOS', mrWhite: 'Nome o segnale' },
                { civilian: 'padre pio', undercover: 'san giovanni rotondo', mrWhite: 'Santo o luogo religioso' },
                { civilian: 'bionz', undercover: 'cantante', mrWhite: 'Artista musicale' },
                { civilian: 'Atrupapackapignack', undercover: 'Truntrainckaifaikcain', mrWhite: 'Parola inventata' },
                { civilian: 'Manelai', undercover: 'Mitrock', mrWhite: 'Nome inventato' },
                { civilian: 'Franshax', undercover: 'Angiulix', mrWhite: 'Nome in stile latino' },
                { civilian: 'amici reali di marco', undercover: 'amici di telegram di marco', mrWhite: 'Gruppo di persone' },
                { civilian: 'Lucio Basile', undercover: 'Michele Gravina', mrWhite: 'Nome di persona' },
                { civilian: 'Transumanza', undercover: 'pecore', mrWhite: 'Attività agricola o animale' },
                { civilian: 'Tarantino', undercover: 'maiali', mrWhite: 'Regista o animale' },
                { civilian: 'Gino quatela', undercover: 'ruggero', mrWhite: 'Nome di persona' },
                { civilian: 'Andrei', undercover: 'romania', mrWhite: 'Nome o paese' },
                { civilian: 'figa di legno', undercover: 'francesca', mrWhite: 'Espressione volgare o nome' },
                { civilian: 'froci', undercover: 'lgbt', mrWhite: 'Orientamento sessuale' },
                { civilian: 'ebrei', undercover: 'gaza', mrWhite: 'Gruppo etnico o luogo' },
                { civilian: 'tedeschi', undercover: 'hitler', mrWhite: 'Nazionalità o figura storica' },
                { civilian: 'samuel', undercover: 'frocio', mrWhite: 'Nome o insulto' },
                { civilian: 'padel', undercover: 'sport', mrWhite: 'Attività sportiva' },
                { civilian: 'calci', undercover: 'mecco', mrWhite: 'Azione fisica o nome' }
            ]
        };

        if (category === 'random') {
            const allCategories = Object.values(allPairs).flat();
            return allCategories;
        }
        
        return allPairs[category] || allPairs.animals;
    }

    assignRoles() {
        const shuffledPlayers = [...this.players].sort(() => Math.random() - 0.5);
        
        // Assegna Mr. White (1 giocatore) - SENZA parola
        // Rimuoviamo la restrizione che Mr. White non possa essere il primo giocatore
        let mrWhiteIndex = Math.floor(Math.random() * shuffledPlayers.length);
        shuffledPlayers[mrWhiteIndex].role = 'mrWhite';
        shuffledPlayers[mrWhiteIndex].word = ''; // Mr. White non ha parola
        
        // Assegna Undercover (1 giocatore) - non può essere Mr. White
        let undercoverIndex = 0;
        do {
            undercoverIndex = Math.floor(Math.random() * shuffledPlayers.length);
        } while (undercoverIndex === mrWhiteIndex);
        
        shuffledPlayers[undercoverIndex].role = 'undercover';
        shuffledPlayers[undercoverIndex].word = this.selectedWordPair.undercover;
        
        // Assegna Civili (tutti gli altri)
        for (let i = 0; i < shuffledPlayers.length; i++) {
            if (i !== mrWhiteIndex && i !== undercoverIndex) {
                shuffledPlayers[i].role = 'civilian';
                shuffledPlayers[i].word = this.selectedWordPair.civilian;
            }
        }
    }

    showGameScreen() {
        document.getElementById('setup-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');
        this.updateGameDisplay();
    }

    updateGameDisplay() {
        document.getElementById('current-round').textContent = this.currentRound;
        document.getElementById('players-left').textContent = this.players.filter(p => !p.eliminated).length;
        this.renderPlayers();
    }

    renderPlayers() {
        const playersList = document.getElementById('players-list');
        playersList.innerHTML = '';
        
        // Ordina i giocatori per ID per mantenere l'ordine corretto
        const sortedPlayers = [...this.players].sort((a, b) => a.id - b.id);
        
        sortedPlayers.forEach(player => {
            const playerCard = document.createElement('div');
            playerCard.className = `player-card ${player.eliminated ? 'eliminated' : ''}`;
            playerCard.innerHTML = `
                <div class="player-name">${player.name}</div>
                <div class="player-role">${player.eliminated ? 'Eliminato' : 'Attivo'}</div>
                ${!player.eliminated ? '<div class="player-hint">👆 Doppio click per vedere il ruolo</div>' : ''}
            `;
            
            // Aggiungiamo un attributo data per memorizzare il ruolo e la parola
            playerCard.dataset.role = player.role;
            playerCard.dataset.word = player.word || '';
            playerCard.dataset.playerId = player.id;
            
            // Aggiungiamo un gestore per il doppio click (per vedere il ruolo)
            if (!player.eliminated) {
                playerCard.addEventListener('dblclick', () => {
                    console.log("Doppio click rilevato su:", player.name);
                    this.showPlayerRole(player);
                });
            }
            
            playersList.appendChild(playerCard);
        });
    }

    showWordsToPlayers() {
        // Prima mostra le regole del gioco
        this.showGameRules();
    }
    
    showPlayerRole(player) {
        // Mostra solo la parola, tranne per Mr. White che vede il ruolo
        let roleModal = document.getElementById('role-view-modal');
        if (!roleModal) {
            roleModal = document.createElement('div');
            roleModal.id = 'role-view-modal';
            roleModal.className = 'modal';
            roleModal.style.display = 'none';
            roleModal.style.position = 'fixed';
            roleModal.style.zIndex = '1000';
            roleModal.style.left = '0';
            roleModal.style.top = '0';
            roleModal.style.width = '100%';
            roleModal.style.height = '100%';
            roleModal.style.overflow = 'auto';
            roleModal.style.backgroundColor = 'rgba(0,0,0,0.7)';
            const modalContent = document.createElement('div');
            modalContent.className = 'modal-content';
            modalContent.style.backgroundColor = '#fefefe';
            modalContent.style.margin = '15% auto';
            modalContent.style.padding = '20px';
            modalContent.style.border = '1px solid #888';
            modalContent.style.width = '80%';
            modalContent.style.maxWidth = '500px';
            modalContent.style.borderRadius = '10px';
            modalContent.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
            const closeBtn = document.createElement('span');
            closeBtn.className = 'close';
            closeBtn.innerHTML = '&times;';
            closeBtn.style.color = '#aaa';
            closeBtn.style.float = 'right';
            closeBtn.style.fontSize = '28px';
            closeBtn.style.fontWeight = 'bold';
            closeBtn.style.cursor = 'pointer';
            const title = document.createElement('h3');
            title.style.marginTop = '0';
            title.style.color = '#333';
            const content = document.createElement('div');
            content.id = 'role-view-content';
            const instruction = document.createElement('p');
            instruction.className = 'role-instruction';
            instruction.style.marginTop = '20px';
            instruction.style.fontStyle = 'italic';
            instruction.style.color = '#666';
            const confirmBtn = document.createElement('button');
            confirmBtn.id = 'close-role-modal';
            confirmBtn.className = 'button';
            confirmBtn.textContent = 'Ho capito';
            confirmBtn.style.display = 'block';
            confirmBtn.style.margin = '20px auto 0';
            confirmBtn.style.padding = '10px 20px';
            confirmBtn.style.backgroundColor = '#4CAF50';
            confirmBtn.style.color = 'white';
            confirmBtn.style.border = 'none';
            confirmBtn.style.borderRadius = '5px';
            confirmBtn.style.cursor = 'pointer';
            modalContent.appendChild(closeBtn);
            modalContent.appendChild(title);
            modalContent.appendChild(content);
            modalContent.appendChild(instruction);
            modalContent.appendChild(confirmBtn);
            roleModal.appendChild(modalContent);
            document.body.appendChild(roleModal);
            closeBtn.addEventListener('click', () => {
                roleModal.style.display = 'none';
            });
            confirmBtn.addEventListener('click', () => {
                roleModal.style.display = 'none';
            });
            window.addEventListener('click', (e) => {
                if (e.target === roleModal) {
                    roleModal.style.display = 'none';
                }
            });
        }
        const title = roleModal.querySelector('h3');
        const content = document.getElementById('role-view-content');
        const instruction = roleModal.querySelector('.role-instruction');
        if (player.role === 'mrWhite') {
            title.textContent = `🎮 Ruolo di ${player.name}`;
            content.innerHTML = `
                <div style="font-size: 1.5rem; color: #e53e3e; margin-bottom: 20px; font-weight: bold;">
                    🎭 ${player.name} è Mr. White!
                </div>
                <div style="font-size: 1.1rem; line-height: 1.6; background-color: #fff5f5; padding: 15px; border-radius: 8px; border: 2px solid #fed7d7;">
                    <p>Non hai una parola specifica.</p>
                    <p>Devi cercare di indovinare la parola dei Civili!</p>
                </div>
            `;
            instruction.textContent = '👁️ Questo è il tuo ruolo. Non mostrarlo agli altri giocatori!';
        } else {
            title.textContent = `👁️ Parola di ${player.name}`;
            content.innerHTML = `
                <div style="font-size: 1.3rem; color: #2b6cb0; margin-bottom: 20px; font-weight: bold;">
                    La tua parola è:
                </div>
                <div style="font-size: 2rem; color: #222; background-color: #f0f4f8; padding: 20px; border-radius: 10px; border: 2px solid #bee3f8; text-align: center;">
                    <strong>${player.word}</strong>
                </div>
            `;
            instruction.textContent = 'Non mostrare la tua parola agli altri giocatori!';
        }
        roleModal.style.display = 'block';
    }

    showGameRules() {
        const modal = document.getElementById('word-modal');
        const wordDisplay = document.getElementById('player-word');
        const instruction = modal.querySelector('.word-instruction');
        
        wordDisplay.innerHTML = `
            <div style="font-size: 1.3rem; margin-bottom: 20px; color: #667eea;">
                <strong>🎭 Regole del Gioco Undercover</strong>
            </div>
            <div style="text-align: left; font-size: 1rem; line-height: 1.6;">
                <p><strong>🎯 Obiettivo:</strong> I Civili devono eliminare Mr. White e Undercover!</p>
                <br>
                <p><strong>👥 Ruoli:</strong></p>
                <p>• <strong>Civili</strong>: Hanno la parola principale</p>
                <p>• <strong>Undercover</strong>: Ha una parola simile ma diversa</p>
                <p>• <strong>Mr. White</strong>: Non ha parola, deve indovinare!</p>
                <br>
                <p><strong>🎮 Come Giocare:</strong></p>
                <p>1. Ogni giocatore descrive la sua parola</p>
                <p>2. Mr. White deve indovinare la parola</p>
                <p>3. I Civili devono scoprire Mr. White e Undercover</p>
                <p>4. Votate per eliminare i sospetti!</p>
            </div>
        `;
        
        instruction.textContent = 'Leggi attentamente le regole, poi clicca "Inizia" per vedere le parole.';
        
        modal.querySelector('h3').textContent = '📖 Regole del Gioco';
        modal.style.display = 'block';
        
        const closeBtn = document.getElementById('close-word-modal');
        closeBtn.textContent = 'Inizia';
        closeBtn.onclick = () => {
            document.getElementById('word-modal').style.display = 'none';
            
            // Reset completo per iniziare dal primo giocatore
            this.currentVoter = -1; // Inizia da -1 così che il primo giocatore sia 0 dopo l'incremento
            
            // Ordina i giocatori per ID per assicurarsi che iniziamo dal giocatore 1
            const activePlayers = this.players
                .filter(p => !p.eliminated)
                .sort((a, b) => a.id - b.id);
                
            console.log("Giocatori ordinati:", activePlayers.map(p => p.id));
            
            // Usa closeWordModal che incrementa currentVoter e mostra la schermata neutra
            this.closeWordModal();
        };
    }

    showNextPlayerWord() {
        // Filtra i giocatori attivi e ordinali per ID
        const activePlayers = this.players
            .filter(p => !p.eliminated)
            .sort((a, b) => a.id - b.id);
        
        // Questa funzione ora viene chiamata solo dalla schermata neutra
        // Assicuriamoci che currentVoter sia un indice valido
        if (this.currentVoter >= 0 && this.currentVoter < activePlayers.length) {
            const currentPlayer = activePlayers[this.currentVoter];
            this.showWordModal(currentPlayer);
        } else {
            console.error("Indice giocatore non valido:", this.currentVoter);
        }
    }

    showWordModal(player) {
        const modal = document.getElementById('word-modal');
        const wordDisplay = document.getElementById('player-word');
        const instruction = modal.querySelector('.word-instruction');
        
        // Pulisci completamente il contenuto precedente
        wordDisplay.innerHTML = '';
        
        if (player.role === 'mrWhite') {
            // Mr. White non ha parola
            wordDisplay.innerHTML = `
                <div style="font-size: 1.5rem; color: #e53e3e; margin-bottom: 20px;">
                    🎭 Sei Mr. White!
                </div>
                <div style="font-size: 1.2rem; color: #4a5568;">
                    Non hai una parola specifica
                </div>
            `;
            instruction.textContent = `Sei Mr. White! Devi indovinare la parola degli altri. Passa il dispositivo al prossimo giocatore.`;
            modal.querySelector('h3').textContent = `${player.name}, il tuo ruolo è:`;
        } else {
            // Altri giocatori hanno parole
            wordDisplay.textContent = player.word;
            instruction.textContent = `Ricorda la tua parola e non rivelarla agli altri! Passa il dispositivo al prossimo giocatore.`;
            modal.querySelector('h3').textContent = `${player.name}, la tua parola è:`;
        }
        
        modal.style.display = 'block';
        
        // Reset del pulsante
        const closeBtn = document.getElementById('close-word-modal');
        closeBtn.textContent = 'Ho capito';
        closeBtn.onclick = () => this.closeWordModal();
    }

    closeWordModal() {
        // Chiudi semplicemente il modal senza avviare la sequenza automatica
        document.getElementById('word-modal').style.display = 'none';
        
        // Questa funzione viene usata in due contesti:
        // 1. Durante l'inizializzazione del gioco per mostrare i ruoli in sequenza
        // 2. Durante il gioco quando un giocatore vuole vedere il proprio ruolo
        
        // Controlliamo se siamo nella fase di inizializzazione del gioco
        if (this.gameState === 'setup') {
            this.currentVoter++;
            
            // Ordina i giocatori per ID per mantenere l'ordine corretto
            const activePlayers = this.players
                .filter(p => !p.eliminated)
                .sort((a, b) => a.id - b.id);
            
            // Se non è l'ultimo giocatore, mostra schermata neutra
            if (this.currentVoter < activePlayers.length) {
                this.showNeutralScreen();
            } else {
                // È l'ultimo giocatore, inizia direttamente il gioco senza mostrare i ruoli
                this.startFirstRound();
            }
        }
        // Se siamo già nel gioco, non facciamo nulla di più
    }

    showNeutralScreen() {
        const modal = document.getElementById('word-modal');
        const wordDisplay = document.getElementById('player-word');
        const instruction = modal.querySelector('.word-instruction');
        
        // Pulisci completamente il contenuto
        wordDisplay.innerHTML = `
            <div style="font-size: 1.5rem; color: #667eea; margin-bottom: 20px;">
                🔄 Passa il Dispositivo
            </div>
            <div style="font-size: 1.1rem;">
                Al prossimo giocatore...
            </div>
        `;
        
        instruction.textContent = 'Passa il dispositivo al prossimo giocatore e clicca "Continua" quando è pronto.';
        
        modal.querySelector('h3').textContent = '📱 Cambio Giocatore';
        modal.style.display = 'block';
        
        const closeBtn = document.getElementById('close-word-modal');
        closeBtn.textContent = 'Continua';
        closeBtn.onclick = () => {
            document.getElementById('word-modal').style.display = 'none';
            // Piccola pausa prima di mostrare la prossima parola
            setTimeout(() => {
                this.showNextPlayerWord();
            }, 500);
        };
    }

    showRolesAndFirstPlayer() {
        // Inizia direttamente il gioco senza mostrare i ruoli
        this.startGamePlay();
    }
    
    startFirstRound() {
        // Inizia direttamente il gioco senza mostrare i ruoli
        this.startGamePlay();
    }

    startGamePlay() {
        this.gameState = 'playing';
        document.getElementById('next-round').disabled = false;
        this.showGameStartMessage();
    }

    showGameStartMessage() {
        // Evita di mostrare il messaggio più volte
        if (this.gameStartMessageShown) {
            return;
        }
        
        this.gameStartMessageShown = true;
        
        const modal = document.getElementById('word-modal');
        const wordDisplay = document.getElementById('player-word');
        const instruction = modal.querySelector('.word-instruction');
        
        // Trova il primo giocatore che deve iniziare (sempre il giocatore con ID più basso)
        // Ordina i giocatori per ID per mantenere l'ordine corretto
        const activePlayers = this.players
            .filter(p => !p.eliminated)
            .sort((a, b) => a.id - b.id);
        const firstPlayer = activePlayers[0]; // Sempre il primo giocatore (ID più basso)
        
        // Pulisci completamente il contenuto
        wordDisplay.innerHTML = `
            <div style="font-size: 1.5rem; color: #667eea; margin-bottom: 20px;">
                🎮 Il Gioco Inizia!
            </div>
            <div style="font-size: 1.1rem;">
                <strong>${firstPlayer.name}</strong> deve iniziare descrivendo la sua parola!
            </div>
        `;
        
        instruction.textContent = 'Usa il pulsante "Espelli Giocatore" per eliminare qualcuno dopo la votazione a voce.';
        
        modal.querySelector('h3').textContent = '🚀 Pronti?';
        modal.style.display = 'block';
        
        const closeBtn = document.getElementById('close-word-modal');
        closeBtn.textContent = 'Inizia il Gioco!';
        closeBtn.onclick = () => {
            document.getElementById('word-modal').style.display = 'none';
        };
    }

    showManualEliminateModal() {
        // Permetti espulsione in qualsiasi stato tranne 'results'
        if (this.gameState === 'results') {
            alert('Il gioco è terminato!');
            return;
        }
        const modal = document.getElementById('eliminate-modal');
        const eliminateOptions = document.getElementById('eliminate-options');
        eliminateOptions.innerHTML = '';
        // Filtra i giocatori attivi
        const activePlayers = this.players.filter(p => !p.eliminated);
        if (activePlayers.length === 0) {
            alert('Non ci sono giocatori da eliminare!');
            return;
        }
        // Assicurati che i giocatori siano ordinati per ID per mantenere l'ordine
        activePlayers.sort((a, b) => a.id - b.id);
        activePlayers.forEach(player => {
            const option = document.createElement('div');
            option.className = 'vote-option';
            option.textContent = player.name;
            option.addEventListener('click', () => this.selectEliminateOption(player.id, option));
            eliminateOptions.appendChild(option);
        });
        modal.style.display = 'block';
    }

    selectEliminateOption(playerId, optionElement) {
        // Rimuovi selezione precedente
        document.querySelectorAll('#eliminate-options .vote-option').forEach(opt => opt.classList.remove('selected'));
        
        // Seleziona nuova opzione
        optionElement.classList.add('selected');
        this.selectedEliminate = playerId;
        
        document.getElementById('confirm-eliminate').disabled = false;
    }

    confirmManualElimination() {
        if (!this.selectedEliminate) return;
        
        document.getElementById('eliminate-modal').style.display = 'none';
        
        // Trova ed elimina il giocatore
        const eliminatedPlayer = this.players.find(p => p.id === this.selectedEliminate);
        eliminatedPlayer.eliminated = true;
        eliminatedPlayer.eliminatedRound = this.currentRound;
        this.eliminatedPlayers.push(eliminatedPlayer);
        
        // Reset selezione
        this.selectedEliminate = null;
        document.getElementById('confirm-eliminate').disabled = true;
        
        // Mostra risultati del round
        this.showRoundResults(eliminatedPlayer);
    }

    startVoting(playerId) {
        if (this.gameState !== 'playing') return;
        
        this.gameState = 'voting';
        this.currentVoterId = playerId; // Salvo l'ID del giocatore corrente
        this.showVoteModal();
    }

    showVoteModal() {
        const modal = document.getElementById('vote-modal');
        const voteOptions = document.getElementById('vote-options');
        
        voteOptions.innerHTML = '';
        
        // Ottieni il giocatore corrente che sta votando
        const currentPlayer = this.players.find(p => p.id === this.currentVoterId);
        
        // Mostra chi sta votando
        const votingTitle = document.createElement('div');
        votingTitle.className = 'voting-title';
        votingTitle.innerHTML = `<strong>${currentPlayer.name}</strong> sta votando:`;
        voteOptions.appendChild(votingTitle);
        
        // Filtra i giocatori attivi escludendo il votante corrente
        const activePlayers = this.players.filter(p => !p.eliminated && p.id !== this.currentVoterId);
        
        // Assicurati che i giocatori siano ordinati per ID per mantenere l'ordine
        activePlayers.sort((a, b) => a.id - b.id);
        
        activePlayers.forEach(player => {
            const option = document.createElement('div');
            option.className = 'vote-option';
            option.textContent = player.name;
            option.addEventListener('click', () => this.selectVoteOption(player.id, option));
            voteOptions.appendChild(option);
        });
        
        modal.style.display = 'block';
    }

    selectVoteOption(playerId, optionElement) {
        // Rimuovi selezione precedente
        document.querySelectorAll('.vote-option').forEach(opt => opt.classList.remove('selected'));
        
        // Seleziona nuova opzione
        optionElement.classList.add('selected');
        this.selectedVote = playerId;
        
        document.getElementById('confirm-vote').disabled = false;
    }

    confirmVote() {
        if (!this.selectedVote) return;
        
        const voter = this.players.find(p => p.id === this.currentVoterId);
        this.votes[voter.name] = this.selectedVote;
        
        document.getElementById('vote-modal').style.display = 'none';
        
        // Controlla se tutti hanno votato
        // Ordina i giocatori per ID per mantenere l'ordine corretto
        const activePlayers = this.players
            .filter(p => !p.eliminated)
            .sort((a, b) => a.id - b.id);
            
        if (Object.keys(this.votes).length >= activePlayers.length) {
            this.processVotes();
        } else {
            this.gameState = 'playing';
        }
    }

    processVotes() {
        // Conta i voti
        const voteCounts = {};
        Object.values(this.votes).forEach(playerId => {
            voteCounts[playerId] = (voteCounts[playerId] || 0) + 1;
        });
        
        // Trova il giocatore con più voti
        let maxVotes = 0;
        let eliminatedPlayerId = null;
        
        Object.entries(voteCounts).forEach(([playerId, votes]) => {
            if (votes > maxVotes) {
                maxVotes = votes;
                eliminatedPlayerId = parseInt(playerId);
            }
        });
        
        // Ordina i giocatori per ID per mantenere l'ordine corretto
        const sortedPlayers = [...this.players].sort((a, b) => a.id - b.id);
        
        // Elimina il giocatore
        const eliminatedPlayer = sortedPlayers.find(p => p.id === eliminatedPlayerId);
        eliminatedPlayer.eliminated = true;
        eliminatedPlayer.eliminatedRound = this.currentRound;
        this.eliminatedPlayers.push(eliminatedPlayer);
        
        // Mostra risultati del round
        this.showRoundResults(eliminatedPlayer);
    }

    showRoundResults(eliminatedPlayer) {
        const modal = document.getElementById('round-results-modal');
        const eliminatedDiv = document.getElementById('eliminated-player');
        const summaryDiv = document.getElementById('round-summary');
        let ruolo = this.getRoleDisplayName(eliminatedPlayer.role);
        let ruoloMsg = '';
        if (eliminatedPlayer.role === 'civilian') {
            ruoloMsg = 'Era un Civile.';
        } else if (eliminatedPlayer.role === 'undercover') {
            ruoloMsg = 'Era Undercover.';
        } else if (eliminatedPlayer.role === 'mrWhite') {
            ruoloMsg = 'Era Mr. White.';
        }
        eliminatedDiv.innerHTML = `
            <h4>${eliminatedPlayer.name} è stato eliminato!</h4>
            <p>Ruolo: <strong>${ruolo}</strong></p>
            <p>${ruoloMsg}</p>
        `;
        // Ordina i giocatori per ID per mantenere l'ordine corretto
        const activePlayers = this.players
            .filter(p => !p.eliminated)
            .sort((a, b) => a.id - b.id);
        summaryDiv.innerHTML = `
            <p>Giocatori rimasti: ${activePlayers.length}</p>
            <p>Round: ${this.currentRound}</p>
        `;
        modal.style.display = 'block';
        // Reset voti per il prossimo round
        this.votes = {};
        this.selectedVote = null;
    }

    continueGame() {
        document.getElementById('round-results-modal').style.display = 'none';
        
        // Controlla condizioni di vittoria
        // Ordina i giocatori per ID per mantenere l'ordine corretto
        const activePlayers = this.players
            .filter(p => !p.eliminated)
            .sort((a, b) => a.id - b.id);
        const mrWhite = activePlayers.find(p => p.role === 'mrWhite');
        const undercover = activePlayers.find(p => p.role === 'undercover');
        
        // Il gioco finisce solo se Mr. White e Undercover sono entrambi eliminati
        const mrWhiteEliminato = !this.players.find(p => p.role === 'mrWhite' && !p.eliminated);
        const undercoverEliminato = !this.players.find(p => p.role === 'undercover' && !p.eliminated);
        if (mrWhiteEliminato && undercoverEliminato) {
            this.endGame();
            return;
        }
        if (activePlayers.length <= 3) {
            // Troppo pochi giocatori rimasti
            this.endGame();
            return;
        }
        this.currentRound++;
        this.gameState = 'playing';
        this.updateGameDisplay();
    }

    nextRound() {
        if (this.gameState !== 'playing') return;
        
        // Se non ci sono stati voti, simula un round
        if (Object.keys(this.votes).length === 0) {
            // Ordina i giocatori per ID per mantenere l'ordine corretto
            const activePlayers = this.players
                .filter(p => !p.eliminated)
                .sort((a, b) => a.id - b.id);
            const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
            this.processVotes();
        }
    }

    endGame() {
        this.gameState = 'results';
        this.showResultsScreen();
    }

    showResultsScreen() {
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('results-screen').classList.add('active');
        
        const resultsDiv = document.getElementById('game-results');
        resultsDiv.innerHTML = '';
        
        // Determina i vincitori
        // Ordina i giocatori per ID per mantenere l'ordine corretto
        const activePlayers = this.players
            .filter(p => !p.eliminated)
            .sort((a, b) => a.id - b.id);
        const mrWhite = activePlayers.find(p => p.role === 'mrWhite');
        const undercover = activePlayers.find(p => p.role === 'undercover');
        
        let winnerText = '';
        if (mrWhite && undercover) {
            winnerText = 'Mr. White e Undercover hanno vinto!';
        } else if (mrWhite) {
            winnerText = 'Mr. White ha vinto!';
        } else if (undercover) {
            winnerText = 'Undercover ha vinto!';
        } else {
            winnerText = 'I Civili hanno vinto!';
        }
        
        resultsDiv.innerHTML = `
            <div class="result-item winner">
                <h3>🏆 ${winnerText}</h3>
            </div>
        `;
        
        // Mostra tutti i giocatori e i loro ruoli
        this.players.forEach(player => {
            const resultItem = document.createElement('div');
            resultItem.className = `result-item ${player.eliminated ? 'loser' : 'winner'}`;
            resultItem.innerHTML = `
                <h4>${player.name}</h4>
                <p>Ruolo: ${this.getRoleDisplayName(player.role)}</p>
                <p>Parola: ${player.word}</p>
                ${player.eliminated ? `<p>Eliminato al Round ${player.eliminatedRound}</p>` : '<p>🏆 Sopravvissuto!</p>'}
            `;
            resultsDiv.appendChild(resultItem);
        });
    }

    getRoleDisplayName(role) {
        const roleNames = {
            'mrWhite': 'Mr. White',
            'undercover': 'Undercover',
            'civilian': 'Civile'
        };
        return roleNames[role] || role;
    }

    showRoles() {
        // Mostra un modal per selezionare il giocatore di cui visualizzare il ruolo
        const modal = document.getElementById('eliminate-modal');
        const eliminateOptions = document.getElementById('eliminate-options');
        
        // Cambia il titolo del modal
        modal.querySelector('h3').textContent = 'Seleziona un giocatore per vedere il suo ruolo';
        
        eliminateOptions.innerHTML = '';
        
        // Filtra i giocatori attivi
        const activePlayers = this.players.filter(p => !p.eliminated);
        
        if (activePlayers.length === 0) {
            alert('Non ci sono giocatori attivi!');
            return;
        }
        
        // Assicurati che i giocatori siano ordinati per ID per mantenere l'ordine
        activePlayers.sort((a, b) => a.id - b.id);
        
        activePlayers.forEach(player => {
            const option = document.createElement('div');
            option.className = 'vote-option';
            option.textContent = player.name;
            option.addEventListener('click', () => {
                // Chiudi il modal
                modal.style.display = 'none';
                // Mostra il ruolo del giocatore selezionato
                this.showPlayerRole(player);
            });
            eliminateOptions.appendChild(option);
        });
        
        // Nascondi il pulsante di conferma
        document.getElementById('confirm-eliminate').style.display = 'none';
        
        modal.style.display = 'block';
        
        // Aggiungi un gestore per il pulsante di chiusura
        const closeBtn = modal.querySelector('.close');
        closeBtn.onclick = () => {
            modal.style.display = 'none';
            // Ripristina il titolo e il pulsante di conferma
            modal.querySelector('h3').textContent = 'Seleziona un giocatore da eliminare';
            document.getElementById('confirm-eliminate').style.display = 'block';
        };
    }

    resetGame() {
        this.players = [];
        this.currentRound = 1;
        this.gameState = 'setup';
        this.selectedWordPair = null;
        this.currentVoter = 0;
        this.currentVoterId = null; // Reset del voter ID
        this.votes = {};
        this.eliminatedPlayers = [];
        this.gameStartMessageShown = false; // Reset del flag
        
        document.getElementById('results-screen').classList.remove('active');
        document.getElementById('setup-screen').classList.add('active');
        
        // Reset form
        document.getElementById('player-count').value = 6;
        document.getElementById('word-category').value = 'random';
        document.getElementById('custom-names').checked = false;
        document.getElementById('player-names-container').style.display = 'none';
    }
}

// Inizializza il gioco quando la pagina è caricata
document.addEventListener('DOMContentLoaded', () => {
    window.undercoverGame = new UndercoverGame();
});

// Funzione globale per il toggle dei nomi personalizzati
function toggleCustomNames() {
    const checkbox = document.getElementById('custom-names');
    const container = document.getElementById('player-names-container');
    
    if (checkbox.checked) {
        container.style.display = 'block';
        // Aggiorna i campi dei nomi
        if (window.undercoverGame) {
            window.undercoverGame.updatePlayerNames();
        }
    } else {
        container.style.display = 'none';
    }
}
