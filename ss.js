var nextBtn = document.querySelector('.next'),
    prevBtn = document.querySelector('.prev'),
    carousel = document.querySelector('.carousel'),
    list = document.querySelector('.list'),
    item = document.querySelector('.item'),
    runningTime = document.querySelector('.timeRunning')
 
let timeRunning = 3000
let timeAutoNext = 7000

nextBtn.onclick = function(){
    showSlider('next')
}

prevBtn.onclick = function(){
    showSlider('prev')
}

let runTimeout

let runNextAuto = setTimeout (() => {
    nextBtn.click()
}, timeAutoNext)


function resetTimeAnimation() {
    runningTime.style.animation = 'none'
    runningTime.offsetHeight /* trigger reflow*/
    runningTime.style.animation = null
    runningTime.style.animation = 'runningTime 7s linear 1 forwards'
}

function showSlider(type){
 let slideitemsDom = list.querySelectorAll('.carousel .list .item')
    if(type === 'next'){
        list.appendChild(slideitemsDom[0])
        carousel.classList.add('next')
    }else{
        list.prepend(slideitemsDom[slideitemsDom.length - 1])
        carousel.classList.add('prev')
    }

    clearTimeout(runTimeout)

    runTimeout = setTimeout(() =>{
        carousel.classList.remove('next')
        carousel.classList.remove('prev')
    }, timeAutoNext)

    clearTimeout(runNextAuto)
    runNextAuto =setTimeout (() => {
        nextBtn.click()
    }, timeAutoNext)

    resetTimeAnimation() // Reset the time animation
}
//start the initial animation
resetTimeAnimation()