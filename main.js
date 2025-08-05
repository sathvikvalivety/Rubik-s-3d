const colors = ['blue', 'green', 'white', 'yellow', 'orange', 'red'];
const pieces = document.getElementsByClassName('piece');
const scrambleMoves = 20;
let isSolving = false;
let isScrambling = false;
let isAnimating = false;
let moveQueue = [];

/**
 * Returns j-th adjacent face of i-th face  
 * @param {*} i 
 * @param {*} j 
 * @returns 
 */
function mx(i, j) {
    return ([2, 4, 3, 5][j % 4 | 0] + i % 2 * ((j | 0) % 4 * 2 + 3) + 2 * (i / 2 | 0)) % 6;
}

function getAxis(face) {
    return String.fromCharCode('X'.charCodeAt(0) + face / 2);
}

/**
 * Moves each of 26 pieces to their places, assigns IDs and attaches stickers
 */
function assembleCube() {

    if (pieces.length === 0) {
        setTimeout(assembleCube, 50);
        return;
    }

    function moveTo(face) {
        id = id + (1 << face);

        const newDiv = createDiv();
        const attribute = `sticker ${colors[face]}`;

        pieces[i].children[face]
            .appendChild(newDiv)
            .setAttribute('class', attribute);

        const axis = getAxis(face);
        const value = face % 2 * 4 - 2;

        return `translate${axis}(${value}em)`;
    }

    for (var id, x, i = 0; id = 0, i < 26; i++) {
        x = mx(i, i % 18);

        const transform = `rotateX(0deg)${moveTo(i % 6)}${i > 5 ? moveTo(x) + (i > 17 ? moveTo(mx(x, x + 2)) : '') : ''}`
        pieces[i].style.transform = transform;

        const pieceId = `piece${id}`;
        pieces[i].setAttribute('id', pieceId);
    }
}

function createDiv() {
    return document.createElement('div');
}

function getPieceBy(face, index, corner) {
    const pieceId = `piece${(1 << face) + (1 << mx(face, index)) + (1 << mx(face, index + 1)) * corner}`;
    return document.getElementById(pieceId);
}

/**
 * Swaps stickers of the face (by clockwise) stated times, thereby rotates the face
 * @param {*} face 
 * @param {*} times 
 */
function swapPieces(face, times) {
    for (var i = 0; i < 6 * times; i++) {
        var piece1 = getPieceBy(face, i / 2, i % 2);
        var piece2 = getPieceBy(face, i / 2 + 1, i % 2);

        for (var j = 0; j < 5; j++) {
            var sticker1 = piece1.children[j < 4 ? mx(face, j) : face].firstChild;
            var sticker2 = piece2.children[j < 4 ? mx(face, j + 1) : face].firstChild;
            var className = sticker1 ? sticker1.className : '';

            if (className) {
                sticker1.className = sticker2.className;
                sticker2.className = className;
            }
        }
    }
}
function scramble() {
    if (isAnimating) return;
    
    // Generate scramble sequence
    moveQueue = [];
    for (let i = 0; i < scrambleMoves; i++) {
        const face = Math.floor(Math.random() * 6);
        const cw = Math.random() > 0.5;
        moveQueue.push({face, cw});
    }
    
    // Execute moves one by one
    executeNextMove();
}

function executeNextMove() {
    if (moveQueue.length === 0) {
        isAnimating = false;
        return;
    }
    
    isAnimating = true;
    const {face, cw} = moveQueue.shift();
    
    animateRotation(face, cw, Date.now());
    
    // Wait for animation to complete before next move
    setTimeout(executeNextMove, 300);
}

function solve() {
    if (isAnimating) return;
    isAnimating = true;
    
    // First reset the cube visually
    resetCube(true);
    
    // Then rotate back to original position
    const originalTransform = 'rotateX(-35deg) rotateY(-135deg)';
    const solveInterval = setInterval(() => {
        const currentTransform = pivot.style.transform.match(/-?\d+\.?\d*/g)?.map(Number) || [0, 0];
        const targetX = -35;
        const targetY = -135;
        
        if (Math.abs(currentTransform[0] - targetX) < 1 && 
            Math.abs(currentTransform[1] - targetY) < 1) {
            clearInterval(solveInterval);
            isAnimating = false;
            pivot.style.transform = originalTransform;
            return;
        }
        
        const newX = currentTransform[0] + (targetX - currentTransform[0]) * 0.1;
        const newY = currentTransform[1] + (targetY - currentTransform[1]) * 0.1;
        pivot.style.transform = `rotateX(${newX}deg) rotateY(${newY}deg)`;
    }, 16);
}

function resetCube(animate = false) {
    // Clear any pending moves
    moveQueue = [];
    isAnimating = false;
    
    // Reset cube rotation
    pivot.style.transform = 'rotateX(-35deg) rotateY(-135deg)';
    
    if (animate) {
        // Remove all stickers but keep the pieces
        const stickers = document.querySelectorAll('.sticker');
        stickers.forEach(sticker => {
            sticker.remove();
        });
        
        // Reassemble cube after a short delay
        setTimeout(() => {
            assembleCube();
        }, 100);
    } else {
        // Instant reset - remove and recreate pieces
        const cube = document.getElementById('cube');
        
        // Store current HTML
        const cubeHTML = cube.innerHTML;
        
        // Clear and recreate
        cube.innerHTML = '';
        setTimeout(() => {
            cube.innerHTML = cubeHTML;
            pieces = document.getElementsByClassName('piece');
            assembleCube();
        }, 50);
    }
}


/**
 * Animates rotation of the face (by clockwise if cw), and then swaps stickers
 * @param {*} face 
 * @param {*} cw 
 * @param {*} currentTime 
 */
function animateRotation(face, cw, currentTime) {
    if (isAnimating && !moveQueue.length) return;
    
    var k = .3 * (face % 2 * 2 - 1) * (2 * cw - 1);
    var qubes = Array(9).fill(pieces[face]).map((value, index) => index ? getPieceBy(face, index / 2, index % 2) : value);

    (function rotatePieces() {
        var passed = Date.now() - currentTime;
        var style = `rotate${getAxis(face)}(${k * passed * (passed < 300)}deg)`;

        qubes.forEach((piece) => {
            piece.style.transform = piece.style.transform.replace(/rotate.\(\S+\)/, style);
        });

        if (passed >= 300) {
            swapPieces(face, 3 - 2 * cw);
            isAnimating = false;
            return;
        }

        requestAnimationFrame(rotatePieces);
    })();
}

function mouseDown(md_e) {
    if (isAnimating) return;

    var startXY = pivot.style.transform.match(/-?\d+\.?\d*/g).map(Number);
    var element = md_e.target.closest('.element');
    var face = [].indexOf.call((element || cube).parentNode.children, element);

    function mouseMove(mm_e) {
        if (element) {
            var gid = /\d/.exec(document.elementFromPoint(mm_e.pageX, mm_e.pageY).id);

            if (gid && gid.input.includes('anchor')) {
                mouseUp();

                var e = element.parentNode.children[mx(face, Number(gid) + 3)].hasChildNodes();
                animateRotation(mx(face, Number(gid) + 1 + 2 * e), e, Date.now());
            }
        }
        else {
            const transform = `rotateX(${startXY[0] - (mm_e.pageY - md_e.pageY) / 2}deg)rotateY(${startXY[1] + (mm_e.pageX - md_e.pageX) / 2}deg)`;
            pivot.style.transform = transform;
        }
    }

    function mouseUp() {
        document.body.appendChild(guide);
        scene.removeEventListener('mousemove', mouseMove);
        document.removeEventListener('mouseup', mouseUp);
        scene.addEventListener('mousedown', mouseDown);
    }

    (element || document.body).appendChild(guide);

    scene.addEventListener('mousemove', mouseMove);
    document.addEventListener('mouseup', mouseUp);
    scene.removeEventListener('mousedown', mouseDown);
}

document.ondragstart = () => false

document.getElementById('scramble').addEventListener('click', scramble);
document.getElementById('solve').addEventListener('click', solve);
document.getElementById('reset').addEventListener('click', () => resetCube(false));
window.addEventListener('load', assembleCube);
scene.addEventListener('mousedown', mouseDown);  