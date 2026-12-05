#![no_std]
// Portable reference primitives, not a claim of native ternary acceleration.
pub fn pack27(t: [i8; 3]) -> Option<u8> {
    if t.iter().any(|&x| !(-1..=1).contains(&x)) { return None; }
    Some((13 + 9*t[0] + 3*t[1] + t[2]) as u8)
}
pub fn unpack27(n: u8) -> Option<[i8; 3]> {
    if n > 26 { return None; }
    Some([(n/9) as i8-1, ((n/3)%3) as i8-1, (n%3) as i8-1])
}
pub fn crt_split(k: u8) -> Option<(u8,u8)> {
    if k>=108 { None } else { Some((k%4,k%27)) }
}
pub fn crt_join(a:u8,b:u8)->Option<u8>{
    if a>=4 || b>=27 { None } else { Some(((81*a as u16+28*b as u16)%108) as u8) }
}
pub fn ternary_dot(w:&[i8],x:&[i8])->Option<i64>{
    if w.len()!=x.len() || w.len()>65536 {return None;}
    let mut sum=0i64;
    for (&a,&b) in w.iter().zip(x) {
        match a {-1=>sum-=b as i64,0=>{},1=>sum+=b as i64,_=>return None}
    }
    Some(sum)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn base27(){for n in 0..27 {assert_eq!(pack27(unpack27(n).unwrap()),Some(n));}assert_eq!(unpack27(27),None);}
    #[test] fn crt(){for k in 0..108 {let (a,b)=crt_split(k).unwrap();assert_eq!(crt_join(a,b),Some(k));}}
    #[test] fn dot(){assert_eq!(ternary_dot(&[-1,0,1],&[-128,127,127]),Some(255));assert_eq!(ternary_dot(&[2],&[1]),None);}
}
