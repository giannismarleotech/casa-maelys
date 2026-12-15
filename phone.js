export function validPhone(value){
 if(typeof value!=='string'||value.length>40||!/^\+?[0-9 ().\/-]+$/.test(value.trim()))return false
 const digits=value.replace(/\D/g,'').replace(/^00/,'')
 return digits.length>=7&&digits.length<=15&&/[1-9]/.test(digits)
}
