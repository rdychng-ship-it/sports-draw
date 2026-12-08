export function timeSlotDuration(time, duration ) {
    //const time = '8:00'
    const [hours, minutes] = time.split(':').map(Number);
  
    let total = (hours* 60) + minutes;
    total += Number(duration);
  
    const newHours = Math.floor(total / 60);
  
    const newMinutes = String(total % 60).padStart(2, '0');
  
    return (newHours + ':' + newMinutes);
  }