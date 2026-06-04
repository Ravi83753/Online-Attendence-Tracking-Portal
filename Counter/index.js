//console.log(`Hello`)
//window.alert(`This is an alert!`)

// This is a comment

/* this
    is 
    a 
    comment
    */

// document.getElementById('myH1').textContent = "Hello!"
// document.getElementById('myP1').textContent = "My name is ravi"

// declaration let x;
// assignment x=100;
// console.log(x)

/* let age = 25
let price = 10.11
let cgpa = 8.01
console.log(`your are ${age} years old`)
console.log(`the price of the bread is $ ${price}`);
console.log(`my b.tech cgpa is ${cgpa}`);
console.log(typeof cgpa) */

/*let firstname = "Ravi"
console.log(`my firstname is ${firstname}`) */

/*let online = true
console.log(typeof online)*/

/*let name="Ravi"
let age=20
let isEnrolled = true
document.getElementById('p1').textContent = `Your Name is ${name}`;
document.getElementById('p2').textContent = `Your are ${age} years old`;
document.getElementById('p3').textContent = `Enrolled: ${isEnrolled}`; */

/*let username;
username = window.prompt(`What is your name?`)
console.log(usernameravi) */
/*let username;
document.getElementById('mybutton').onclick = function(){
    username = document.getElementById('username').value
    document.getElementById("myH1").textContent = `Welcome ${username}`
}*/

/*let age = window.prompt(`what is your age?`);
age=Number(age)
age+=1
console.log(age,typeof age)*/


// type conversion
/* let x="Somasa"
let y="Somasa"
let z="Somasa"

x = Number(x)
y = String(y)
z = Boolean(z)

console.log(x,typeof x)
console.log(y,typeof y)
console.log(z,typeof z) */

// circumference of a circle = 2*pi*r

/*let radius;
const PI=3.14;
let circumference;



document.getElementById('mybutton').onclick = function(){
    radius = document.getElementById('myinput').value
    radius = Number(radius)
    circumference = 2*PI*radius
    document.getElementById('myoutput').textContent = `${circumference} cm`

} */


counterValue = document.getElementById('labelcounter')
increasebtn = document.getElementById('increase')
resetbtn = document.getElementById('reset')
decreasebtn = document.getElementById('decrease')
count = 0

increasebtn.onclick = function(){
    count++
    counterValue.textContent=count
}

resetbtn.onclick = function(){
    count=0
    counterValue.textContent=count
}

decreasebtn.onclick = function(){
    count--
    counterValue.textContent=count
}