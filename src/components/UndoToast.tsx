interface Props {
  title: string;
  onUndo: () => void;
}

/** 畫面底部的提示：剛移除了一本書，可以按「復原」。 */
export default function UndoToast({ title, onUndo }: Props) {
  return (
    <div className="undo-toast" role="status">
      <span className="undo-toast__text">已移除《{title}》</span>
      <button type="button" onClick={onUndo}>
        復原
      </button>
    </div>
  );
}
