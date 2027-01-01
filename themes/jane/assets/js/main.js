import initCommentCounts from './initCommentCounts';
import initToc from './initToc';

/* main */
document.addEventListener('DOMContentLoaded', () => {
  initToc();
  initCommentCounts();
});
