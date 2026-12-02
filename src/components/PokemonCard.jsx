import './PokemonCard.css';

export default function PokemonCard({ pokemon }) {
  const { id, name, image, types, description } = pokemon;
  return (
    <article className={`card type-${types[0]}`}>
      <span className="card-id">#{String(id).padStart(3, '0')}</span>
      <img className="card-img" src={image} alt={name} loading="lazy" />
      <h2 className="card-name">{name}</h2>
      <ul className="card-types">
        {types.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="card-desc">{description}</p>
    </article>
  );
}
