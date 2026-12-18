const canvas = document.querySelector('canvas');
const canvasContext = canvas.getContext('2d');

const leftHealthBar = document.querySelector('.hud-life-bar-one');
const rightHealthBar = document.querySelector('.hud-life-bar-two');
const timer = document.querySelector('.hud-timer');

const overlayDialog = document.querySelector('.overlay');
const dialogWinner = document.querySelector('.dialog');


canvas.width = 1024;
canvas.height = 576;

console.dir(leftHealthBar);

canvasContext.fillRect(0, 0, canvas.width, canvas.height);

const gravity = 0.7;

class Weapon {
    constructor({ width, height, damage }) {
        this.width = width;
        this.height = height;
        this.color = '#c9c9c9';
        this.damage = damage;
    }
}


class Character {
    constructor({ position, velocity, color }) {
        this.position = position;
        this.velocity = velocity;
        this.width = 50;
        this.height = 150;
        this.speed = 5;
        this.maxJumpHeight = -20;
        this.color = color;
        this.currentJump = false;
        this.isAttacking = false;
        this.health = 100;
        this.direction = 1;
    }


    setWeapon(weapon) {
        this.currentWeapon = weapon;
    }

    get rangeWeapon() {
        return this.getPositionWeapon.x + this.currentWeapon.width;
    }

    get getPositionWeapon() {
        let x = this.direction == 1 ? this.position.x : this.position.x - (this.currentWeapon.width - this.width);
        let y = this.position.y;
        return {
            x,
            y,
        };
    }

    draw() {
        canvasContext.fillStyle = this.color;
        canvasContext.fillRect(this.position.x, this.position.y, this.width, this.height);

        // if (this.currentWeapon && this.isAttacking) {
        //     canvasContext.fillStyle = this.currentWeapon.color;
        //     canvasContext.fillRect(this.position.x, this.position.y, this.currentWeapon.size.width, this.currentWeapon.size.height);
        // }

        canvasContext.fillStyle = this.currentWeapon.color;
        canvasContext.fillRect(this.getPositionWeapon.x, this.getPositionWeapon.y, this.currentWeapon.width, this.currentWeapon.height);
    }

    update() {
        this.draw();

        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        if ((this.position.y + this.height + this.velocity.y) >= canvas.height) {
            this.velocity.y = 0;
        } else {
            this.velocity.y += gravity;
        }

        /// ifs para protejer de passar da tela
        if ((this.position.x + this.width + this.velocity.x) >= canvas.width) {
            this.position.x = canvas.width - this.width;
        }
        if (this.position.x < 0) {
            this.position.x = 0;
        }
    }
}


let player = new Character({
    position: { x: 0, y: 0 },
    velocity: {
        x: 0, y: 0,
    },
    color: '#4b1cd9',
});

let enemy = new Character({
    position: { x: 500, y: 0 },
    velocity: {
        x: 0, y: 0,
    },
    color: '#f05c0c',
});

player.setWeapon(new Weapon({
    width: 140,
    height: 32,
    damage: 10,
}));


enemy.setWeapon(new Weapon({
    width: 150,
    height: 40,
    damage: 10,
}));


const gameState = {
    isGameOver: false,
    stage: 1,
}


const playerState = {
    player,
    keys: {
        a: {
            pressed: false,
        },
        d: {
            pressed: false,
        },
        'w': {
            pressed: false,
        },

    },
    lastKey: null,
    healthBar: leftHealthBar,
    receiveDamage: function (damage) {
        this.player.health -= damage;
        this.healthBar.style.width = `${this.player.health}%`;
    }
}

const enemyState = {
    enemy,
    keys: {
        'ArrowLeft': {
            pressed: false,
        },
        'ArrowRight': {
            pressed: false,
        },
        'ArrowUp': {
            pressed: false,
        },

    },
    lastKey: null,
    healthBar: rightHealthBar,
    receiveDamage: function (damage) {
        this.enemy.health -= damage;
        this.healthBar.style.width = `${this.enemy.health}%`;
    }
}




function handleMovements() {
    if (playerState.keys.w.pressed) {
        jump(true);
    }


    if (enemyState.keys['ArrowUp'].pressed) {
        jump(false);
    }

    /// tem um bug aqui talvez normalizar a velocidade
    // if (!playerState.currentJump) {
    //     playerState.player.velocity.x = 0;
    // }

    playerState.player.velocity.x = 0;

    if (playerState.keys.a.pressed && playerState.lastKey === 'a') {
        playerState.player.velocity.x = -5;
        playerState.player.direction = -1;
    } else if (playerState.keys.d.pressed && playerState.lastKey === 'd') {
        playerState.player.velocity.x = 5;
        playerState.player.direction = 1;

    }


    enemyState.enemy.velocity.x = 0;
    if (enemyState.keys['ArrowLeft'].pressed && enemyState.lastKey === 'ArrowLeft') {
        enemyState.enemy.velocity.x = -5;
        enemyState.enemy.direction = -1;

    } else if (enemyState.keys['ArrowRight'].pressed && enemyState.lastKey === 'ArrowRight') {
        enemyState.enemy.velocity.x = 5;
        enemyState.enemy.direction = 1;
    }


}

function startNewStageGame() {

    player.position = { x: 0, y: 0 };
    player.velocity = { x: 0, y: 0 };
    playerState.lastKey = null;

    enemy.position = { x: 500, y: 0 };
    enemy.velocity = { x: 0, y: 0 };
    enemyState.lastKey = null;

    gameState.stage += 1;
}

function handleWinner() {
    if (gameState.isGameOver) {
        return;
    }
    let { player } = playerState;
    let { enemy } = enemyState;
    if (player.health > 0 && enemy.health > 0) {
        return;
    }
    let mensagem = player.health > 0 ? 'player ganhou a luta!!!' : 'Inimigo ganhou a luta!!!';

    dialogWinner.querySelector('#winner').textContent = mensagem;

    overlayDialog.classList.remove('hidden');
    dialogWinner.classList.remove('hidden');
    gameState.isGameOver = true;
    dialogWinner.addEventListener('click', () => {
        console.log('cliquei no overlay');
        if (overlayDialog.classList.contains('hidden') == false) {
            dialogWinner.querySelector('#winner').textContent = '';
            overlayDialog.classList.add('hidden');
            dialogWinner.classList.add('hidden');
            gameState.isGameOver = false;
        }
    });
}



function handleCollisions() {
    var { player } = playerState;
    let { enemy } = enemyState;

    console.log(player.position, player.rangeWeapon, enemy.position);
    console.log((player.position.y + player.currentWeapon.height));

    if ((player.direction == 1 && player.position.x <= (enemy.position.x + enemy.width) && player.rangeWeapon >= enemy.position.x) &&
        ((player.position.y + player.currentWeapon.height) >= enemy.position.y) &&
        playerState.player.isAttacking) {
        enemyState.receiveDamage(player.currentWeapon.damage);
        playerState.player.isAttacking = false;

    } else if (((player.position.x + player.width) >= enemy.position.x && (enemy.position.x + enemy.width + player.currentWeapon.width) >= player.rangeWeapon) &&
        ((player.position.y + player.currentWeapon.height) >= enemy.position.y) &&
        playerState.player.isAttacking) {
        enemyState.receiveDamage(player.currentWeapon.damage);
        playerState.player.isAttacking = false;
    }


    if ((enemy.direction == 1 && enemy.position.x <= (player.position.x + player.width) && enemy.rangeWeapon >= player.position.x) &&
        ((enemy.position.y + enemy.currentWeapon.height) >= player.position.y) &&
        enemyState.enemy.isAttacking) {
        playerState.receiveDamage(enemy.currentWeapon.damage);
        enemyState.enemy.isAttacking = false;

    } else if (((enemy.position.x + enemy.width) >= player.position.x && (player.position.x + player.width + enemy.currentWeapon.width) >= enemy.rangeWeapon) &&
        ((enemy.position.y + enemy.currentWeapon.height) >= player.position.y) &&
        enemyState.enemy.isAttacking) {
          playerState.receiveDamage(enemy.currentWeapon.damage);
        enemyState.enemy.isAttacking = false;
    }


    // if (player.rangeWeaponX >= enemy.position.x && player.position.x <= (enemy.position.x + enemy.width) &&
    //     (player.position.y + player.currentWeapon.size.height) >= enemy.position.y &&
    //     playerState.player.isAttacking
    // ) {
    //     enemyState.receiveDamage(player.currentWeapon.damage);
    //     playerState.player.isAttacking = false;

    // }

    // if (enemy.rangeWeaponX >= player.position.x && enemy.position.x <= (player.position.x + player.width) &&
    //     (enemy.position.y + enemy.currentWeapon.size.height) >= player.position.y &&
    //     enemyState.enemy.isAttacking
    // ) {
    //     playerState.receiveDamage(enemy.currentWeapon.damage);
    //     enemyState.enemy.isAttacking = false;
    // }
}


function jump(isPlayer) {
    if (isPlayer) {
        if (playerState.player.velocity.y < 0) {
            playerState.player.currentJump = true;
        } else {
            playerState.player.currentJump = false;
        }

        if (!playerState.currentJump && playerState.player.velocity.y == 0) {
            playerState.player.velocity.y = playerState.player.maxJumpHeight;
            playerState.player.currentJump = true;
        }
    } else {
        if (enemyState.enemy.velocity.y < 0) {
            enemyState.enemy.currentJump = true;
        } else {
            enemyState.enemy.currentJump = false;
        }

        if (!enemyState.currentJump && enemyState.enemy.velocity.y == 0) {
            enemyState.enemy.velocity.y = enemyState.enemy.maxJumpHeight;
            enemyState.enemy.currentJump = true;
        }
    }

}



function animate() {
    window.requestAnimationFrame(animate);
    canvasContext.fillStyle = 'black';
    canvasContext.fillRect(0, 0, canvas.width, canvas.height);


    player.update();
    enemy.update();
    handleWinner();

    if (gameState.isGameOver) {
        return;
    }
    handleMovements();
    handleCollisions();
}

animate();

window.addEventListener('keydown', (event) => {
    switch (event.key) {
        case 'a':
            playerState.keys.a.pressed = true;
            playerState.lastKey = 'a';
            break;
        case 'd':
            playerState.keys.d.pressed = true;
            playerState.lastKey = 'd';
            break;
        case 'w':
            playerState.keys.w.pressed = true;
            break;
        case ' ':
            playerState.player.isAttacking = true;
            break;

        case 'ArrowLeft':
            enemyState.keys['ArrowLeft'].pressed = true;
            enemyState.lastKey = 'ArrowLeft';
            break;
        case 'ArrowRight':
            enemyState.keys['ArrowRight'].pressed = true;
            enemyState.lastKey = 'ArrowRight';
            break;
        case 'ArrowUp':
            enemyState.keys['ArrowUp'].pressed = true;
            break;
        case 'ç':
            enemyState.enemy.isAttacking = true;
            break;
    }

});

window.addEventListener('keyup', (event) => {
    switch (event.key) {
        case 'a':
            playerState.keys.a.pressed = false;
            break;
        case 'd':
            playerState.keys.d.pressed = false;
            break;
        case 'w':
            playerState.keys.w.pressed = false;
            break;
        case ' ':
            playerState.player.isAttacking = false;
            break;


        case 'ArrowLeft':
            enemyState.keys['ArrowLeft'].pressed = false;
            break;
        case 'ArrowRight':
            enemyState.keys['ArrowRight'].pressed = false;
            break;
        case 'ArrowUp':
            enemyState.keys['ArrowUp'].pressed = false;
            break;
        case 'ç':
            enemyState.enemy.isAttacking = false;
            break;
    }
});

