export const answered = value => value !== '' && value != null && value !== false;
export const growth = (done, total) => total ? Math.floor(done*4/total) : 0;
