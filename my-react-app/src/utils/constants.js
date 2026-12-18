export const START_COURTS = 3;
export const ROWS = 10; // 1 header row + 9 time slots

export const initial_teams = [
    {id: 'meow', name: 'Meow'},
    {id: 'woof', name: 'Woof'},
    {id: 'moo', name: 'Moo'},
    {id: 'roar', name: 'Roar'},
    {id: 'iron', name: 'Iron'},
    {id: 'bronze', name: 'Bronze'},
    {id: 'silver', name: 'Silver'},
    {id: 'copper', name: 'Copper'}
]

export const initial_groups = [
    {id: 'g1', name: 'A', color: 'red', teamsId: ['meow', 'woof', 'moo', 'roar']},
    {id: 'g2', name: 'B', color: 'blue', teamsId: ['iron', 'bronze', 'silver', 'copper']}
]

// Colours a group can use. Game and team text is white, so these are all dark enough to read on.
export const GROUP_COLORS = ['red', 'blue', 'green', 'orange', 'purple', 'teal', 'deeppink', 'sienna'];
