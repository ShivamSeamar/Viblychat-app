import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import axios from "axios";
import multiavatar from "@multiavatar/multiavatar/esm";
import loader from "../assets/loader.gif";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import {
  getAvatarSrc,
  localStorageKey,
  setAvatarRoute,
} from "../utils/APIRoutes";

export default function SetAvatar() {
  const navigate = useNavigate();

  const [avatars, setAvatars] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState(undefined);

  const toastOptions = useMemo(
    () => ({
      position: "bottom-right",
      autoClose: 8000,
      pauseOnHover: true,
      draggable: true,
      theme: "dark",
    }),
    [],
  );

  // Check user login
  useEffect(() => {
    if (!localStorage.getItem(localStorageKey)) {
      navigate("/login");
    }
  }, [navigate]);

  // Set selected avatar as profile picture
  const setProfilePicture = async () => {
    if (selectedAvatar === undefined) {
      toast.error("Please select an avatar", toastOptions);
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem(localStorageKey));

      if (!user || !user._id) {
        toast.error("User session expired. Please login again.", toastOptions);
        navigate("/login");
        return;
      }

      const { data } = await axios.post(`${setAvatarRoute}/${user._id}`, {
        image: avatars[selectedAvatar],
      });

      if (data.isSet) {
        user.isAvatarImageSet = true;
        user.avatarImage = data.image;

        localStorage.setItem(localStorageKey, JSON.stringify(user));

        navigate("/");
      } else {
        toast.error("Error setting avatar. Please try again.", toastOptions);
      }
    } catch (error) {
      console.error("Set avatar error:", error);

      toast.error("Unable to set avatar. Please try again.", toastOptions);
    }
  };

  // Generate 4 Multiavatar images
  useEffect(() => {
    let isMounted = true;

    const loadAvatars = async () => {
      try {
        const avatarNames = [
          `Avatar-${Math.random() * 100000}`,
          `Avatar-${Math.random() * 100000}`,
          `Avatar-${Math.random() * 100000}`,
          `Avatar-${Math.random() * 100000}`,
        ];

        const generatedAvatars = avatarNames.map((name) => {
          const svg = multiavatar(name);

          return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        });

        if (isMounted) {
          setAvatars(generatedAvatars);
        }
      } catch (error) {
        console.error("Multiavatar error:", error);

        if (isMounted) {
          toast.error(
            "Could not load avatars. Please refresh and try again.",
            toastOptions,
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadAvatars();

    return () => {
      isMounted = false;
    };
  }, [toastOptions]);

  return (
    <>
      {isLoading ? (
        <Container>
          <img src={loader} alt="loader" className="loader" />
        </Container>
      ) : (
        <Container>
          <div className="title-container">
            <h1>Pick an Avatar as your profile picture</h1>
          </div>

          <div className="avatars">
            {avatars.map((avatar, index) => {
              return (
                <div
                  key={avatar}
                  className={`avatar ${
                    selectedAvatar === index ? "selected" : ""
                  }`}
                >
                  <img
                    src={getAvatarSrc(avatar)}
                    alt="avatar"
                    onClick={() => setSelectedAvatar(index)}
                  />
                </div>
              );
            })}
          </div>

          <button onClick={setProfilePicture} className="submit-btn">
            Set as Profile Picture
          </button>

          <ToastContainer />
        </Container>
      )}
    </>
  );
}

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 3rem;
  background-color: #131324;
  height: 100vh;
  width: 100vw;

  .loader {
    max-inline-size: 100%;
  }

  .title-container {
    h1 {
      color: white;
    }
  }

  .avatars {
    display: flex;
    gap: 2rem;

    .avatar {
      border: 0.4rem solid transparent;
      padding: 0.4rem;
      border-radius: 5rem;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: 0.5s ease-in-out;

      img {
        height: 6rem;
        transition: 0.5s ease-in-out;
        cursor: pointer;
      }
    }

    .selected {
      border: 0.4rem solid #4e0eff;
    }
  }

  .submit-btn {
    background-color: #4e0eff;
    color: white;
    padding: 1rem 2rem;
    border: none;
    font-weight: bold;
    cursor: pointer;
    border-radius: 0.4rem;
    font-size: 1rem;
    text-transform: uppercase;

    &:hover {
      background-color: #4e0eff;
    }
  }
`;
