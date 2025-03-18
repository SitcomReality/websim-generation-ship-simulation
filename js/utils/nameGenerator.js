export function generateRandomName() {
  const firstNames = [
    'Alex', 'Jordan', 'Taylor', 'Riley', 'Casey', 'Skyler', 'Avery', 
    'Morgan', 'Quinn', 'Reese', 'Blake', 'Dakota', 'Harper', 'Bailey',
    'Zion', 'Nova', 'Eden', 'Phoenix', 'Indigo', 'Sage', 'Wren', 'Aspen'
  ];
  
  const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Chen', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson',
    'Patel', 'Khan', 'Ahmed', 'Singh', 'Kumar', 'Liu', 'Wang', 'Kim', 'Park'
  ];
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  
  return `${firstName} ${lastName}`;
}

