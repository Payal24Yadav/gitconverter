const ImageCard = ({ image }) => {
  return (
    <div className="border rounded-xl p-2 shadow-md">
      <img
        src={image}
        alt="uploaded"
        className="w-full h-40 object-cover rounded-lg"
      />
    </div>
  );
};

export default ImageCard;