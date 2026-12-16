export default function Home() {
  return (
    <form>
      <label htmlFor="owner">Owner</label>
      <input id="owner" type="text" />

      <label htmlFor="repository">Repository</label>
      <input id="repository" type="text" />

      <button type="submit">Submit</button>
    </form>
  );
}
